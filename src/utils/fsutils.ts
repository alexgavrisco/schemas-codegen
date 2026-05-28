import path from "node:path";
import fg from "fast-glob";

export async function expandGlobPaths(
    rootPath: string,
    paths: string[]
): Promise<string[]> {
    const files = await fg(paths, {
        cwd: rootPath,
        onlyFiles: true,
        unique: true,
        dot: false,
        absolute: true,
        followSymbolicLinks: false
    });
    const safe = files.filter((f) => path.resolve(f).startsWith(rootPath));
    safe.sort((a, b) => a.localeCompare(b));
    return safe;
}

export function resolvePath(fsPath: string): string {
    return path.isAbsolute(fsPath)
        ? fsPath
        : path.resolve(process.cwd(), fsPath);
}
