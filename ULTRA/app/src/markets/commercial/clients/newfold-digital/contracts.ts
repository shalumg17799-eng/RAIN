/**
 * Contracts of the `newfold.*` bespoke (tier 4) component types: identity,
 * version, the props each takes, the defaults the component applies, its
 * variants and where the implementation lives (core/catalog/contracts.ts).
 *
 * First drafted from the recorded answers by `npm run contracts:infer`, then
 * owned here: when a component's props change, change its schema in the same
 * commit. `core/catalog/contracts.test.ts` fails if a recorded answer stops
 * matching, a binding points at another component, or a type is missing.
 * Objects are open (extra fields pass); a field is optional when a recorded
 * answer omits it or the component defaults it. A state field uses the
 * standard status vocabulary where its values are those words, else the enum
 * of the domain values the component draws; free text stays a string.
 */
import { z } from 'zod';
import { defineContracts } from '@core/catalog/contracts';

/** Shared by several types below. */
const metrics = z.object({
  renewalVolume: z.array(z.object({
    time: z.string(),
    volume: z.number(),
    marker: z.string().nullable(),
  })),
  contactReasons: z.array(z.object({
    reason: z.string(),
    pct: z.number(),
  })),
  cycleComparison: z.array(z.object({
    hour: z.string(),
    april: z.number(),
    today: z.number(),
  })),
  waitForecast: z.array(z.object({
    time: z.string(),
    withAction: z.number(),
    withoutAction: z.number(),
  })),
  agentAllocation: z.object({
    moved: z.number(),
    from: z.string(),
    to: z.string(),
    etaMinutes: z.number(),
    bluehostHealth: z.number(),
    targetRecovery: z.string(),
  }),
  saveDesk: z.object({
    capacityPct: z.number(),
    abandonedDelta: z.string(),
    atRisk: z.array(z.object({
      customer: z.string(),
      tenure: z.string(),
      ltv: z.string(),
      churn: z.number(),
      offer: z.string(),
    })),
  }),
  outageTimeline: z.array(z.object({
    time: z.string(),
    contacts: z.number(),
    event: z.string().nullable(),
  })),
  handleTimeDiff: z.array(z.object({
    type: z.string(),
    handleTime: z.number(),
    savePct: z.number(),
  })),
  recommendedActions: z.array(z.object({
    title: z.string(),
    outcome: z.string(),
    tradeoff: z.string(),
    tone: z.enum(['policy', 'primary']),
  })),
  outageRegion: z.object({
    region: z.string(),
    affectedAccounts: z.number(),
    storePlanShare: z.number(),
    nodes: z.array(z.object({
      id: z.string(),
      status: z.enum(['down', 'healthy', 'recovering']),
    })),
  }),
  saveRateProjection: z.array(z.object({
    approach: z.string(),
    saveRate: z.number(),
  })),
  dailyReport: z.object({
    serviceLevel: z.array(z.object({
      time: z.string(),
      actual: z.number().nullable(),
      projected: z.number().nullable(),
    })),
    target: z.number(),
    nowLabel: z.string(),
    workstreams: z.array(z.object({
      id: z.string(),
      title: z.string(),
      detail: z.string(),
      action: z.string(),
      metric: z.string(),
      metricLabel: z.string(),
      status: z.string(),
      tone: z.enum(['pending', 'progress', 'watch']),
    })),
  }),
});
/** Shared by several types below. */
const metrics2 = z.object({
  brandRollup: z.array(z.object({
    brand: z.string(),
    serviceLevel: z.string(),
    agents: z.number(),
    status: z.enum(['critical', 'healthy']),
    note: z.string(),
  })),
  serviceLevelByBrand: z.array(z.object({
    brand: z.string(),
    thisWeek: z.number(),
    lastWeek: z.number(),
  })),
  scenarios: z.array(z.object({
    label: z.string(),
    notes: z.string(),
    netsol_sl: z.string(),
    bluehost_sl: z.string(),
    aggregate_sl: z.string(),
    cost: z.string(),
    budget_impact: z.string(),
    highlight: z.boolean(),
  })),
  migrationPhases: z.array(z.object({
    phase: z.string(),
    progress: z.number(),
    status: z.enum(['at_risk', 'behind', 'complete', 'pending']),
    window: z.string(),
  })),
  licenseWindow: z.string(),
  flowParity: z.array(z.object({
    flow: z.string(),
    legacy: z.string(),
    unified: z.string(),
    status: z.enum(['failing']),
  })),
  weeklyReport: z.array(z.object({
    section: z.string(),
    value: z.string(),
    trend: z.string(),
    detail: z.string(),
  })),
  cascade: z.array(z.object({
    node: z.string(),
    detail: z.string(),
    tone: z.enum(['action', 'critical', 'trigger']),
  })),
  escalationMemo: z.object({
    to: z.string(),
    subject: z.string(),
    highlights: z.array(z.object({
      label: z.string(),
      value: z.string(),
    })),
    body: z.string(),
  }),
  monthCompare: z.array(z.object({
    metric: z.string(),
    last: z.string(),
    current: z.string(),
    delta: z.string(),
    positive: z.boolean(),
    spark: z.array(z.number()),
  })),
});

export default defineContracts([
  {
    type: 'newfold.agent_allocation_panel',
    version: 1,
    title: 'Agent allocation panel',
    description: 'Real-time agent allocation: how many agents move from one queue to another, a live countdown to the recovery target, and the donor queue\'s health on a gauge.',
    whyNotCatalog: 'Kept custom: the recovery countdown ticks every second from the card\'s own timer, which a shared block would freeze at answer time.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/operations/AgentAllocationPanel',
    example: { persona: 'newfold_ops', flowKey: 'newfold_ops_act_agents' },
    schema: z.object({
      metrics: metrics,
    }),
  },
  {
    type: 'newfold.brand_rollup_table',
    version: 1,
    title: 'Brand rollup table',
    description: 'Service level, agents and status for each brand, with the brand chosen in the header selector focused and the others dimmed.',
    whyNotCatalog: 'Kept custom: the table follows the brand selector in the header, a context read a shared block may not make.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/brandFilter#BrandRollupTable',
    example: { persona: 'newfold_director', flowKey: 'newfold_dir_signal_1_service' },
    schema: z.object({
      metrics: metrics2,
    }),
  },
  {
    type: 'newfold.cascade_diagram',
    version: 1,
    title: 'Cascade diagram',
    description: 'The renewal-spike cascade as four tinted steps joined by down arrows, from the Marketing batch to Bluehost going critical, with the conclusion beneath.',
    whyNotCatalog: 'Kept custom: shared callouts stack without the arrows that make the steps read as one chain of cause and effect.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/director/CascadeDiagram',
    example: { persona: 'newfold_director', flowKey: 'newfold_dir_signal_1_service' },
    schema: z.object({
      metrics: metrics2,
    }),
  },
  {
    type: 'newfold.daily_ops_report',
    version: 1,
    title: 'Daily ops report',
    description: 'The visual half of Sofia\'s daily ops report: service level measured to now then projected (dashed) to target, and the four workstreams as status cards with a coloured edge, a status pill and the number that says whether each is handled.',
    whyNotCatalog: 'Kept custom: as data_table rows the workstream status cards would become plain rows with coloured words.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/operations/DailyOpsReport',
    example: { persona: 'newfold_ops', flowKey: 'newfold_ops_daily_report' },
    schema: z.object({
      metrics: metrics,
    }),
  },
  {
    type: 'newfold.memo_preview',
    version: 1,
    title: 'Memo preview',
    description: 'The drafted SI escalation memo: recipient and subject lines, the body, compact fact tiles and the send note, framed as an email preview.',
    whyNotCatalog: 'Kept custom: the shared stat draws each fact as a 24px headline, so the compact memo tiles would become large KPI tiles.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/director/MemoPreview',
    example: { persona: 'newfold_director', flowKey: 'newfold_dir_act_si_escalation' },
    schema: z.object({
      metrics: metrics2,
    }),
  },
  {
    type: 'newfold.migration_timeline',
    version: 1,
    title: 'Migration timeline',
    description: 'The Network Solutions consolidation as a phase timeline: a status icon, a progress bar coloured by status and the slip note per phase, with the days-to-license-expiry pill in the header.',
    whyNotCatalog: 'Kept custom: as data_table rows the timeline loses its status icons and its status-coloured progress bars.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/director/MigrationTimeline',
    example: { persona: 'newfold_director', flowKey: 'newfold_dir_consolidation_detail' },
    schema: z.object({
      metrics: z.object({
        brandRollup: z.array(z.object({
          brand: z.string(),
          serviceLevel: z.string(),
          agents: z.number(),
          status: z.enum(['at_risk', 'behind', 'critical', 'healthy']),
          note: z.string(),
        })),
        serviceLevelByBrand: z.array(z.object({
          brand: z.string(),
          thisWeek: z.number(),
          lastWeek: z.number(),
        })),
        scenarios: z.array(z.object({
          label: z.string(),
          notes: z.string(),
          netsol_sl: z.string(),
          bluehost_sl: z.string(),
          aggregate_sl: z.string(),
          cost: z.string(),
          budget_impact: z.string(),
          highlight: z.boolean(),
        })),
        migrationPhases: z.array(z.object({
          phase: z.string(),
          progress: z.number(),
          status: z.enum(['at_risk', 'behind', 'complete', 'pending']),
          window: z.string(),
        })),
        licenseWindow: z.string(),
        flowParity: z.array(z.object({
          flow: z.string(),
          legacy: z.string(),
          unified: z.string(),
          status: z.enum(['at_risk', 'behind', 'failing']),
        })),
        weeklyReport: z.array(z.object({
          section: z.string(),
          value: z.string(),
          trend: z.string(),
          detail: z.string(),
        })),
        cascade: z.array(z.object({
          node: z.string(),
          detail: z.string(),
          tone: z.enum(['action', 'critical', 'trigger']),
        })),
        escalationMemo: z.object({
          to: z.string(),
          subject: z.string(),
          highlights: z.array(z.object({
            label: z.string(),
            value: z.string(),
          })),
          body: z.string(),
        }),
        monthCompare: z.array(z.object({
          metric: z.string(),
          last: z.string(),
          current: z.string(),
          delta: z.string(),
          positive: z.boolean(),
          spark: z.array(z.number()),
        })),
      }),
    }),
  },
  {
    type: 'newfold.month_comparison_table',
    version: 1,
    title: 'Month comparison table',
    description: 'Month-over-month comparison of six care measures: last month, this month, the change coloured good or bad, and a six-month sparkline per row.',
    whyNotCatalog: 'Kept custom: each row carries a six-month sparkline, a column neither data_table nor kpi_table draws.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/director/MonthComparisonTable',
    example: { persona: 'newfold_director', flowKey: 'newfold_dir_month_compare' },
    schema: z.object({
      metrics: metrics2,
    }),
  },
  {
    type: 'newfold.save_desk_panel',
    version: 1,
    title: 'Save desk panel',
    description: 'Save-desk load against capacity with the over-capacity figure in red, the high-value at-risk accounts with churn scores and offer tags, and the tailored-versus-generic save-rate bars.',
    whyNotCatalog: 'Kept custom: the shared blocks drop the red capacity figure, the abandoned-calls pill and the offer tags.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/operations/SaveDeskPanel',
    example: { persona: 'newfold_ops', flowKey: 'newfold_ops_signal_3_savedesk' },
    schema: z.object({
      metrics: metrics,
    }),
  },
  {
    type: 'newfold.service_level_by_brand_chart',
    version: 1,
    title: 'Service level by brand chart',
    description: 'Service level per brand this week beside last week, against the 80% target, with this week\'s bars coloured by how far below target each brand sits.',
    whyNotCatalog: 'Kept custom: only this week\'s bars are coloured by status beside last week\'s grey ones; the shared chart\'s pointStatus colours every series at a label, so last week would turn red too.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/director/ServiceLevelByBrandChart',
    example: { persona: 'newfold_director', flowKey: 'newfold_dir_signal_1_service' },
    schema: z.object({
      metrics: metrics2,
    }),
  },
  {
    type: 'newfold.site_down_correlation',
    version: 1,
    title: 'Site down correlation',
    description: 'Site-down contacts against the IT incident marker as a line, beside the affected region\'s nodes as status-coloured squares, the store-plan share bar and the known-issue note.',
    whyNotCatalog: 'Kept custom: the shared blocks would turn the region\'s status-coloured node squares into a segmented bar with counts.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/operations/SiteDownCorrelation',
    example: { persona: 'newfold_ops', flowKey: 'newfold_ops_signal_2_outage' },
    schema: z.object({
      metrics: metrics,
    }),
  },
  {
    type: 'newfold.wait_time_forecast',
    version: 1,
    title: 'Wait time forecast',
    description: 'Wait time with intervention (solid) against without (dashed) toward the 4-minute target, and the three recommended actions as numbered cards with their outcome and trade-off.',
    whyNotCatalog: 'Kept custom: the shared line chart draws the without-intervention projection solid, and the action cards would lose their green outcome and amber trade-off lines.',
    tenants: ['newfold_digital'],
    implementation: '@/components/contact-center/brand-care/operations/WaitTimeForecast',
    example: { persona: 'newfold_ops', flowKey: 'newfold_ops_recommendations' },
    schema: z.object({
      metrics: z.object({
        renewalVolume: z.array(z.object({
          time: z.string(),
          volume: z.number(),
          marker: z.string().nullable(),
        })),
        contactReasons: z.array(z.object({
          reason: z.string(),
          pct: z.number(),
        })),
        cycleComparison: z.array(z.object({
          hour: z.string(),
          april: z.number(),
          today: z.number(),
        })),
        waitForecast: z.array(z.object({
          time: z.string(),
          withAction: z.number(),
          withoutAction: z.number(),
        })),
        agentAllocation: z.object({
          moved: z.number(),
          from: z.string(),
          to: z.string(),
          etaMinutes: z.number(),
          bluehostHealth: z.number(),
          targetRecovery: z.string(),
        }),
        saveDesk: z.object({
          capacityPct: z.number(),
          abandonedDelta: z.string(),
          atRisk: z.array(z.object({
            customer: z.string(),
            tenure: z.string(),
            ltv: z.string(),
            churn: z.number(),
            offer: z.string(),
          })),
        }),
        outageTimeline: z.array(z.object({
          time: z.string(),
          contacts: z.number(),
          event: z.string().nullable(),
        })),
        handleTimeDiff: z.array(z.object({
          type: z.string(),
          handleTime: z.number(),
          savePct: z.number(),
        })),
        recommendedActions: z.array(z.object({
          title: z.string(),
          outcome: z.string(),
          tradeoff: z.string(),
          tone: z.enum(['policy', 'primary']),
        })),
        outageRegion: z.object({
          region: z.string(),
          affectedAccounts: z.number(),
          storePlanShare: z.number(),
          nodes: z.array(z.object({
            id: z.string(),
            status: z.enum(['down', 'healthy', 'recovering']),
          })),
        }),
        saveRateProjection: z.array(z.object({
          approach: z.string(),
          saveRate: z.number(),
        })),
        dailyReport: z.object({
          serviceLevel: z.array(z.object({
            time: z.string(),
            actual: z.number().nullable(),
            projected: z.number().nullable(),
          })),
          target: z.number(),
          nowLabel: z.string(),
          workstreams: z.array(z.object({
            id: z.string(),
            title: z.string(),
            detail: z.string(),
            action: z.string(),
            metric: z.string(),
            metricLabel: z.string(),
            status: z.string(),
            tone: z.enum(['pending', 'policy', 'progress', 'watch']),
          })),
        }),
      }),
    }),
  },
]);
