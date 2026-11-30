import { z } from "zod";

export const resourcePageSchema = z.object({
  meta: z.object({
    content_type: z.enum([
      "checklist",
      "template",
      "guide",
      "tips",
      "framework",
      "calendar",
      "glossary",
      "budget_allocator",
      "best_practices",
    ]),
    vertical: z.string(),
    channel: z.string().optional(),
    role: z.string().optional(),
  }),
  seo: z.object({
    title: z.string(),
    description: z.string(),
    keywords: z.array(z.string()),
    slug: z.string(),
    noindex: z.boolean().optional(),
  }),
  content: z.object({
    intro: z.string(),
    sections: z.array(
      z.object({
        heading: z.string(),
        items: z.array(
          z.object({
            title: z.string(),
            description: z.string(),
            difficulty: z
              .enum(["beginner", "intermediate", "advanced"])
              .optional(),
            priority: z
              .enum(["critical", "important", "nice-to-have"])
              .optional(),
            channel_relevance: z.array(z.string()).optional(),
          })
        ),
      })
    ),
    pro_tips: z.array(z.string()),
    related_tools: z.array(
      z.object({
        slug: z.string(),
        relevance: z.string(),
      })
    ),
    related_resources: z.array(
      z.object({
        slug: z.string(),
        title: z.string(),
        type: z.string(),
      })
    ).optional(),
    cta: z.object({
      text: z.string(),
      link: z.string(),
    }),
  }),
});

export const freeToolSchema = z.object({
  meta: z.object({
    tool_type: z.enum([
      "calculator",
      "estimator",
      "generator",
      "analyzer",
      "converter",
      // Has its own page (src/pages/tools/<slug>.astro); [...slug] skips it.
      "template",
    ]),
    vertical: z.string().optional(),
    channel: z.string().optional(),
  }),
  seo: z.object({
    title: z.string(),
    description: z.string(),
    keywords: z.array(z.string()),
    slug: z.string(),
  }),
  tool_config: z.object({
    inputs: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
        type: z.enum(["number", "currency", "percentage", "select"]),
        default_value: z.union([z.number(), z.string()]),
        min: z.number().optional(),
        max: z.number().optional(),
        step: z.number().optional(),
        options: z
          .array(
            z.object({
              label: z.string(),
              value: z.string(),
            })
          )
          .optional(),
        help_text: z.string().optional(),
      })
    ),
    formula: z.string(),
    output: z.object({
      label: z.string(),
      format: z.enum(["currency", "number", "percentage"]),
      description: z.string(),
    }),
    presets: z
      .array(
        z.object({
          name: z.string(),
          values: z.record(z.union([z.number(), z.string()])),
        })
      )
      .optional(),
    /**
     * Optional "solve for" modes. Each mode shows only the inputs it names and
     * swaps in its own formula and output, so one page can answer e.g. CPM,
     * impressions or budget. The first mode is the default; when modes are set,
     * `formula` and `output` above are unused.
     */
    modes: z
      .array(
        z.object({
          id: z.string(),
          label: z.string(),
          inputs: z.array(z.string()),
          formula: z.string(),
          output: z.object({
            label: z.string(),
            format: z.enum(["currency", "number", "percentage"]),
            description: z.string(),
          }),
        })
      )
      .optional(),
    /**
     * Optional live chart under the result: `y_formula` plotted while the input
     * named by `x` runs from 0 to `x_max_formula`, with the visitor's own value
     * marked. Both formulas use the calculator's input ids, like `formula`.
     */
    chart: z
      .object({
        title: z.string(),
        x: z.string(),
        x_label: z.string(),
        x_max_formula: z.string(),
        y_formula: z.string(),
        y_label: z.string(),
        y_format: z.enum(["currency", "number", "percentage"]),
        caption: z.string().optional(),
      })
      .optional(),
    /**
     * Optional multi-channel reach planner shown under the calculator
     * (ReachPlanner.vue). Each channel is a budget and CPM, plus the share of
     * the audience that channel can reach at all. The planner works out each
     * channel's reach, the combined reach, effective reach (1+, 2+, 3+…) and
     * the frequency distribution.
     */
    planner: z
      .object({
        title: z.string(),
        intro: z.string().optional(),
        universe: z.number().positive(),
        /** Label for total rating points; TRPs when the audience is a target audience. */
        points_label: z.enum(["GRPs", "TRPs"]).optional(),
        channels: z
          .array(
            z.object({
              name: z.string(),
              budget: z.number().nonnegative(),
              cpm: z.number().positive(),
              ceiling: z.number().min(1).max(100),
            })
          )
          .min(1),
      })
      .optional(),
  }),
  content: z.object({
    intro: z.string(),
    /** A one- or two-sentence direct answer shown above the calculator. */
    quick_answer: z.string().optional(),
    how_it_works: z.string(),
    /** Optional benchmark table, e.g. typical CPM ranges by channel. */
    benchmarks: z
      .object({
        title: z.string(),
        columns: z.tuple([z.string(), z.string()]),
        rows: z.array(z.tuple([z.string(), z.string()])),
        note: z.string().optional(),
      })
      .optional(),
    faq: z.array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    ),
    related_tools: z.array(
      z.object({
        slug: z.string(),
        relevance: z.string(),
      })
    ),
    cta: z.object({
      text: z.string(),
      link: z.string(),
    }),
  }),
});

export const glossaryPageSchema = z.object({
  meta: z.object({
    category: z.string(),
    vertical: z.string().optional(),
    channel: z.string().optional(),
  }),
  seo: z.object({
    title: z.string(),
    description: z.string(),
    keywords: z.array(z.string()),
    slug: z.string(),
  }),
  term: z.object({
    name: z.string(),
    abbreviation: z.string().optional(),
    definition: z.string(),
    extended_explanation: z.string(),
    example: z.string(),
    why_it_matters: z.string(),
    related_terms: z.array(
      z.object({
        slug: z.string(),
        name: z.string(),
      })
    ),
    vertical_context: z
      .array(
        z.object({
          vertical: z.string(),
          note: z.string(),
        })
      )
      .optional(),
  }),
  content: z.object({
    faq: z.array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    ),
    cta: z.object({
      text: z.string(),
      link: z.string(),
    }),
  }),
});

export type ResourcePage = z.infer<typeof resourcePageSchema>;
export type FreeTool = z.infer<typeof freeToolSchema>;
export type GlossaryPage = z.infer<typeof glossaryPageSchema>;
