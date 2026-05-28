import { Command } from "commander";
import fs from "node:fs";
import { readConfig } from "./config";
import { generateToFiles } from "./generator";
import { resolvePath } from "./utils/fsutils";

interface GenerateCommandOptions {
    configPath: string;
    parallelExecutionEnabled: boolean;
}

async function handleGenerate(options: GenerateCommandOptions) {
    const resolvedConfigPath = resolvePath(options.configPath);
    const config = await readConfig(resolvedConfigPath);
    const resolvedSchemasRoot = resolvePath(config.schemasRoot);

    if (!fs.existsSync(resolvedSchemasRoot)) {
        throw Error(`Schemas root doesn't exist ${resolvedSchemasRoot}`);
    }

    for (const job of config.jobs) {
        try {
            await generateToFiles(
                resolvedSchemasRoot,
                job.input,
                job.generator
            );
            console.log(`Processed job ${job.name}`);
        } catch (e) {
            console.error(`Failed processing job ${job.name}`, e);
        }
    }
}

export function createParser(argv: string[]) {
    const program = new Command();

    program
        .name("schemas-codegen")
        .description(
            "A helper tool for code generation from OpenAPI/AsyncAPI/JSON Schemas"
        )
        .command("generate <config>")
        .option("-p --parallel", "Enable parallel job execution")
        .action(async (configPath: string, options) => {
            await handleGenerate({
                configPath,
                parallelExecutionEnabled: !!options.parallel
            });
        });

    program.parse(argv);
}
