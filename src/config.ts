import fs from "node:fs/promises";
import yaml from "js-yaml";
import { z } from "zod";

const OpenAPIInputSchema = z
    .object({
        kind: z.literal("openapi"),
        file: z.string().min(1)
    })
    .strict();

const JsonSchemaInputSchema = z
    .object({
        kind: z.literal("jsonSchema"),
        files: z.array(z.string().min(1)).min(1)
    })
    .strict();

const AsyncAPIInputSchema = z
    .object({
        kind: z.literal("asyncapi"),
        file: z.string().min(1)
    })
    .strict();

export const InputSchema = z.discriminatedUnion("kind", [
    OpenAPIInputSchema,
    JsonSchemaInputSchema,
    AsyncAPIInputSchema
]);

const ModelinaGeneratorSchema = z
    .object({
        kind: z.literal("modelina"),
        language: z.enum(["kotlin", "java"]),
        outDir: z.string().min(1),
        options: z.record(z.any()).optional()
    })
    .strict();

const SwiftOpenAPIGenerator = z
    .object({
        kind: z.literal("swift-openapi"),
        outDir: z.string().min(1),
        options: z
            .object({
                generate: z
                    .array(z.enum(["types", "client", "server"]))
                    .default(["types"]),
                accessModifier: z
                    .enum(["internal", "public"])
                    .default("internal")
            })
            .partial()
            .default({ generate: ["types"], accessModifier: "internal" })
    })
    .strict();

export const GeneratorSchema = z.discriminatedUnion("kind", [
    ModelinaGeneratorSchema,
    SwiftOpenAPIGenerator
]);

export const JobSchema = z
    .object({
        name: z.string().min(1),
        input: InputSchema,
        generator: GeneratorSchema
    })
    .strict();

export const ConfigSchema = z
    .object({
        schemasRoot: z.string().min(1),
        jobs: z.array(JobSchema).min(1)
    })
    .strict();

export type ModelinaGenerator = z.infer<typeof ModelinaGeneratorSchema>;
export type GeneratorConfig = z.infer<typeof GeneratorSchema>;
export type InputConfig = z.infer<typeof InputSchema>;
export type Config = z.infer<typeof ConfigSchema>;
export type Job = z.infer<typeof JobSchema>;

export async function readConfig(configPath: string): Promise<Config> {
    const raw = await fs.readFile(configPath, "utf8");
    const cfg = ConfigSchema.parse(yaml.load(raw));
    return cfg;
}
