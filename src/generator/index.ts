import { GeneratorConfig, InputConfig } from "../config";
import { ModelinaCodeGenerator } from "./modelina";
import { CodeGenerator } from "./types";

export async function generateToFiles(
    schemasRoot: string,
    input: InputConfig,
    generatorConfig: GeneratorConfig
): Promise<void> {
    let codeGenerator: CodeGenerator;
    switch (generatorConfig.kind) {
        case "modelina":
            codeGenerator = new ModelinaCodeGenerator(schemasRoot);
            break;
        default:
            throw new Error("Unsupported generator type");
    }
    await codeGenerator.generateToFiles(input, generatorConfig);
}
