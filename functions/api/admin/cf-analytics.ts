import {
    isAdminAuthenticated,
    type AdminAuthEnv,
} from "../../_lib/admin-auth";

type Env = AdminAuthEnv & {
    CF_ACCOUNT_ID?: string;
    CF_API_TOKEN?: string;
    CF_WEB_ANALYTICS_SITE_TAG?: string;
};

type RumGroup = {
    count?: number;
    sum?: {
        visits?: number;
    };
    dimensions?: {
        requestPath?: string;
    };
};

type CfGraphQlResponse = {
    data?: {
        viewer?: {
            accounts?: Array<{
                last24h?: RumGroup[];
                last7d?: RumGroup[];
                last30d?: RumGroup[];
                topPages?: RumGroup[];
            }>;
        };
    };
    errors?: Array<{
        message?: string;
    }>;
};

const CF_GRAPHQL_ENDPOINT = "https://api.cloudflare.com/client/v4/graphql";

const RUM_ANALYTICS_QUERY = `
query SaranwakRealVisitors(
  $accountTag: String!
  $siteTag: String!
  $start24h: Time!
  $start7d: Time!
  $start30d: Time!
  $end: Time!
) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      last24h: rumPageloadEventsAdaptiveGroups(
        limit: 1
        filter: {
          siteTag: $siteTag
          datetime_geq: $start24h
          datetime_leq: $end
          bot: 0
        }
      ) {
        count
        sum {
          visits
        }
      }
      last7d: rumPageloadEventsAdaptiveGroups(
        limit: 1
        filter: {
          siteTag: $siteTag
          datetime_geq: $start7d
          datetime_leq: $end
          bot: 0
        }
      ) {
        count
        sum {
          visits
        }
      }
      last30d: rumPageloadEventsAdaptiveGroups(
        limit: 1
        filter: {
          siteTag: $siteTag
          datetime_geq: $start30d
          datetime_leq: $end
          bot: 0
        }
      ) {
        count
        sum {
          visits
        }
      }
      topPages: rumPageloadEventsAdaptiveGroups(
        limit: 5
        filter: {
          siteTag: $siteTag
          datetime_geq: $start7d
          datetime_leq: $end
          bot: 0
        }
        orderBy: [count_DESC]
      ) {
        count
        sum {
          visits
        }
        dimensions {
          requestPath
        }
      }
    }
  }
}
`;

function extractMetric(groups?: RumGroup[]) {
    const first = groups?.[0];
    return {
        visits: Number(first?.sum?.visits ?? 0),
        pageViews: Number(first?.count ?? 0),
    };
}

function json(body: unknown, status = 200) {
    return Response.json(body, {
        status,
        headers: {
            "Cache-Control": "no-store",
        },
    });
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
    try {
        if (!(await isAdminAuthenticated(context.request, context.env))) {
            return json(
                {
                    success: false,
                    message: "Unauthorized. Silakan login ulang.",
                },
                401
            );
        }

        const accountId = context.env.CF_ACCOUNT_ID?.trim();
        const apiToken = context.env.CF_API_TOKEN?.trim();
        const siteTag = context.env.CF_WEB_ANALYTICS_SITE_TAG?.trim();

        if (!accountId || !apiToken || !siteTag) {
            return json(
                {
                    success: false,
                    configured: false,
                    message:
                        "CF_ACCOUNT_ID, CF_API_TOKEN, atau CF_WEB_ANALYTICS_SITE_TAG belum dikonfigurasi.",
                },
                200
            );
        }

        const now = new Date();
        const end = now.toISOString();
        const start24h = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
        const start7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const start30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

        const cfResponse = await fetch(CF_GRAPHQL_ENDPOINT, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                query: RUM_ANALYTICS_QUERY,
                variables: {
                    accountTag: accountId,
                    siteTag,
                    start24h,
                    start7d,
                    start30d,
                    end,
                },
            }),
        });

        const payload = (await cfResponse.json()) as CfGraphQlResponse;

        if (!cfResponse.ok || (payload.errors && payload.errors.length > 0)) {
            const firstError =
                payload.errors?.[0]?.message ||
                `Cloudflare API error (${cfResponse.status})`;
            return json(
                {
                    success: false,
                    configured: true,
                    message: firstError,
                },
                502
            );
        }

        const accountData = payload.data?.viewer?.accounts?.[0];

        return json({
            success: true,
            configured: true,
            fetchedAt: end,
            periods: {
                "24h": extractMetric(accountData?.last24h),
                "7d": extractMetric(accountData?.last7d),
                "30d": extractMetric(accountData?.last30d),
            },
            topPages: (accountData?.topPages ?? []).map((item) => ({
                path: item.dimensions?.requestPath || "/",
                pageViews: Number(item.count ?? 0),
                visits: Number(item.sum?.visits ?? 0),
            })),
        });
    } catch (error) {
        console.error("GET /api/admin/cf-analytics error:", error);
        return json(
            {
                success: false,
                configured: true,
                message: "Gagal mengambil data Cloudflare Web Analytics.",
            },
            500
        );
    }
};
