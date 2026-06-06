#!/usr/bin/env node
import { promises as fs } from "node:fs";
import path from "node:path";
import {
    KotlinFileGenerator,
    KotlinRenderCompleteModelOptions
} from "@asyncapi/modelina";
import $RefParser from "@apidevtools/json-schema-ref-parser";
import { KOTLIN_CONSTRAINTS_PRESET } from "./presets/ConstraintsPreset";
import { KOTLIN_JACKSON_PRESET } from "./presets/JacksonPreset";
import { InputConfig, ModelinaGenerator } from "../../config";
import { CodeGenerator } from "../types";
import { expandGlobPaths } from "../../utils/fsutils";

function resolveOutPath(
    baseDir: string,
    outDir: string,
    generatorConfig: ModelinaGenerator
): string {
    const outPaths = [baseDir, outDir];
    if (
        generatorConfig.language == "kotlin" ||
        generatorConfig.language == "java"
    ) {
        outPaths.push(...generatorConfig.options?.packageName?.split("."));
    }
    return path.resolve(...outPaths);
}

export class ModelinaCodeGenerator implements CodeGenerator {
    private schemasRoot: string;

    constructor(schemasRoot: string) {
        this.schemasRoot = schemasRoot;
    }

    async generateToFiles(
        input: InputConfig,
        output: ModelinaGenerator
    ): Promise<void> {
        const generator = new KotlinFileGenerator({
            presets: [
                {
                    preset: KOTLIN_CONSTRAINTS_PRESET,
                    options: {
                        useJakarta: true
                    }
                },
                {
                    preset: KOTLIN_JACKSON_PRESET,
                    options: {
                        jacksonVersion: "V3"
                    }
                }
            ]
        });
        const outPath = resolveOutPath(process.cwd(), output.outDir, output);

        await fs.mkdir(outPath, { recursive: true });

        switch (input.kind) {
            case "jsonSchema": {
                const schemas = await expandGlobPaths(
                    this.schemasRoot,
                    input.files
                );
                for await (const schemaPath of schemas) {
                    const schema = await $RefParser.dereference(schemaPath, {
                        dereference: { circular: "ignore" }
                    });
                    await generator.generateToFiles(
                        schema,
                        outPath,
                        (output.options ||
                            {}) as KotlinRenderCompleteModelOptions
                    );
                }
                break;
            }
            default: {
                return Promise.reject("Unsupported input type");
            }
        }

        await Promise.resolve();
    }
}
