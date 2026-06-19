import { parse } from "acorn"
import { ancestor } from "acorn-walk"
import MagicString from "magic-string"

/**
 * Lightweight JavaScript instrumentation. It parses the user's solution and
 * injects probe calls at a conservative, semantically-safe set of sites:
 *
 * - function bodies  -> `function_call` probe carrying simple parameters
 * - loop bodies      -> `loop` probe (catches infinite loops via the budget)
 * - `let`/`const`/assignments in a block -> `variable_change` probe
 * - `return expr`    -> wraps the value so it can be reported as a `return`
 *
 * Probes are only inserted where they cannot change control flow (e.g. never
 * inside a brace-less `if`/loop body, never inside a `for(...)` header). When a
 * site cannot be instrumented safely it is simply skipped, so the rewritten
 * code always runs with identical behaviour — tracing is an enhancement, never
 * a requirement.
 */

export const TRACE_HOOK = "__avTrace__"
export const RETURN_HOOK = "__avReturn__"

export type InstrumentResult =
  | { ok: true; code: string }
  | { ok: false; reason: "INSTRUMENTATION_FAILED"; message: string }

type Loc = { start: { line: number } }

type EsNode = {
  type: string
  start: number
  end: number
  loc?: Loc
  [key: string]: unknown
}

function lineOf(node: EsNode): number {
  return node.loc?.start.line ?? 0
}

function isBlock(node: EsNode | undefined): node is EsNode {
  return !!node && node.type === "BlockStatement"
}

function isStatementContainer(node: EsNode | undefined): boolean {
  return !!node && (node.type === "BlockStatement" || node.type === "Program")
}

function simpleParamNames(params: EsNode[]): string[] {
  return params.filter((param) => param.type === "Identifier").map((param) => String(param.name))
}

function objectLiteral(names: string[]): string {
  return `{${names.join(",")}}`
}

export function instrumentJavaScript(code: string): InstrumentResult {
  let ast: EsNode
  try {
    ast = parse(code, { ecmaVersion: "latest", locations: true, allowReturnOutsideFunction: true }) as unknown as EsNode
  } catch (error) {
    return {
      ok: false,
      reason: "INSTRUMENTATION_FAILED",
      message: error instanceof Error ? error.message : "Failed to parse code",
    }
  }

  const ms = new MagicString(code)

  const injectFunctionEntry = (fn: EsNode) => {
    const body = fn.body as EsNode | undefined
    if (!isBlock(body)) {
      return
    }
    const names = simpleParamNames((fn.params as EsNode[]) ?? [])
    ms.appendLeft(body.start + 1, ` ${TRACE_HOOK}("function_call",${lineOf(fn)},${objectLiteral(names)});`)
  }

  const injectLoop = (loop: EsNode, trackedNames: string[]) => {
    const body = loop.body as EsNode | undefined
    if (!isBlock(body)) {
      return
    }
    ms.appendLeft(body.start + 1, ` ${TRACE_HOOK}("loop",${lineOf(loop)},${objectLiteral(trackedNames)});`)
  }

  const declarationNames = (declaration: EsNode | undefined): string[] => {
    if (!declaration || declaration.type !== "VariableDeclaration") {
      return []
    }
    const declarators = (declaration.declarations as EsNode[]) ?? []
    return declarators
      .map((declarator) => declarator.id as EsNode)
      .filter((id) => id.type === "Identifier")
      .map((id) => String(id.name))
  }

  try {
    ancestor(ast as never, {
      FunctionDeclaration: (node) => injectFunctionEntry(node as unknown as EsNode),
      FunctionExpression: (node) => injectFunctionEntry(node as unknown as EsNode),
      ArrowFunctionExpression: (node) => injectFunctionEntry(node as unknown as EsNode),
      WhileStatement: (node) => injectLoop(node as unknown as EsNode, []),
      DoWhileStatement: (node) => injectLoop(node as unknown as EsNode, []),
      ForStatement: (node) => injectLoop(node as unknown as EsNode, declarationNames((node as unknown as EsNode).init as EsNode)),
      ForOfStatement: (node) => injectLoop(node as unknown as EsNode, declarationNames((node as unknown as EsNode).left as EsNode)),
      ForInStatement: (node) => injectLoop(node as unknown as EsNode, declarationNames((node as unknown as EsNode).left as EsNode)),
      VariableDeclaration: (node, _state, ancestors) => {
        const current = node as unknown as EsNode
        const parent = ancestors[ancestors.length - 2] as unknown as EsNode | undefined
        if (!isStatementContainer(parent)) {
          return
        }
        const names = declarationNames(current)
        if (names.length === 0) {
          return
        }
        ms.appendLeft(current.end, `${TRACE_HOOK}("variable_change",${lineOf(current)},${objectLiteral(names)});`)
      },
      ExpressionStatement: (node, _state, ancestors) => {
        const current = node as unknown as EsNode
        const parent = ancestors[ancestors.length - 2] as unknown as EsNode | undefined
        if (!isStatementContainer(parent)) {
          return
        }
        const expression = current.expression as EsNode | undefined
        if (!expression || expression.type !== "AssignmentExpression") {
          return
        }
        const target = expression.left as EsNode | undefined
        if (!target || target.type !== "Identifier") {
          return
        }
        const name = String(target.name)
        ms.appendLeft(current.end, `${TRACE_HOOK}("variable_change",${lineOf(current)},${objectLiteral([name])});`)
      },
      ReturnStatement: (node, _state, ancestors) => {
        const current = node as unknown as EsNode
        const argument = current.argument as EsNode | undefined
        if (argument) {
          ms.appendLeft(argument.start, `${RETURN_HOOK}(${lineOf(current)},(`)
          ms.appendRight(argument.end, "))")
          return
        }
        const parent = ancestors[ancestors.length - 2] as unknown as EsNode | undefined
        if (isStatementContainer(parent)) {
          ms.appendLeft(current.start, `${TRACE_HOOK}("return",${lineOf(current)},{});`)
        }
      },
    })
  } catch (error) {
    return {
      ok: false,
      reason: "INSTRUMENTATION_FAILED",
      message: error instanceof Error ? error.message : "Failed to instrument code",
    }
  }

  return { ok: true, code: ms.toString() }
}
