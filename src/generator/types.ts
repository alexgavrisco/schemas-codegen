import { GeneratorConfig, InputConfig } from "../config";

export interface CodeGenerator {
    /**
     * Generate code to files on disk based on the given input + output config.
     */
    generateToFiles(
        input: InputConfig,
        generatorConfig: GeneratorConfig
    ): Promise<void>;
}
