import { ConstrainedDictionaryModel, KotlinPreset } from "@asyncapi/modelina";

/**
 * jackson-annotations kept the `com.fasterxml.jackson.annotation` package in
 * Jackson 3 (only core/databind moved to `tools.jackson`), so the annotation
 * import is identical for V2 and V3.
 */

const JACKSON_ANNOTATION_DEPENDENCY =
    "import com.fasterxml.jackson.annotation.*;";

export const KOTLIN_JACKSON_PRESET: KotlinPreset = {
    class: {
        self({ renderer, content, options }) {
            renderer.dependencyManager.addDependency(
                JACKSON_ANNOTATION_DEPENDENCY
            );
            return content;
        },
        property({ renderer, property, content, model }) {
            if (model.options.isExtended) {
                return "";
            }

            // Dictionaries with `unwrap` serialization can't carry @JsonProperty —
            // they need the any-getter/any-setter pair instead.
            const isDictionary =
                property.property instanceof ConstrainedDictionaryModel;
            const isUnwrapped =
                isDictionary &&
                (property.property as ConstrainedDictionaryModel)
                    .serializationType === "unwrap";

            const blocks: string[] = [];

            if (isUnwrapped) {
                // Kotlin data classes have no explicit setter, so the any-setter goes
                // on the backing field; the any-getter on the (implicit) getter.
                blocks.push(
                    renderer.renderAnnotation("JsonAnyGetter", null, "get:")
                );
                blocks.push(
                    renderer.renderAnnotation("JsonAnySetter", null, "field:")
                );
                if (!property.required) {
                    blocks.push(
                        renderer.renderAnnotation(
                            "JsonInclude",
                            "JsonInclude.Include.NON_NULL",
                            "get:"
                        )
                    );
                }
                blocks.push(content);
                return renderer.renderBlock(blocks);
            }

            blocks.push(
                renderer.renderAnnotation(
                    "JsonProperty",
                    `"${property.unconstrainedPropertyName}"`,
                    "get:"
                )
            );

            if (!property.required) {
                blocks.push(
                    renderer.renderAnnotation(
                        "JsonInclude",
                        "JsonInclude.Include.NON_NULL",
                        "get:"
                    )
                );
            }

            blocks.push(content);
            return renderer.renderBlock(blocks);
        }
    },
    enum: {
        self({ renderer, content, options }) {
            renderer.dependencyManager.addDependency(
                JACKSON_ANNOTATION_DEPENDENCY
            );
            // The Kotlin EnumRenderer bakes `(val value: <Type>)` into its output and
            // exposes no getValue hook, so place @JsonValue by rewriting that header.
            // @JsonValue drives both serialization and deserialization, so no
            // @JsonCreator is needed (and there is no default fromValue body anyway).
            return content.replace("(val value:", "(@get:JsonValue val value:");
        },
        item({ content, model, item }) {
            const defaultValue = model.originalInput?.default;
            if (item.originalInput === defaultValue) {
                return `@JsonEnumDefaultValue ${content}`;
            }
            return content;
        }
    }
};
