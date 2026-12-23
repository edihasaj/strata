import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined): string | undefined => value;

export const variables = defineEnvVars({
	CONFIG_PATH: {
		schema: optional,
		description: 'Path of the dashboard YAML file. Defaults to config/config.yml.'
	},
	STRATA_CF_ACCESS_CLIENT_ID: {
		schema: optional,
		description: 'Cloudflare Access service token ID for health probes.'
	},
	STRATA_CF_ACCESS_CLIENT_SECRET: {
		schema: optional,
		description: 'Cloudflare Access service token secret for health probes.'
	},
	STRATA_CF_ACCESS_ORIGINS: {
		schema: optional,
		description: 'Origins that receive the Cloudflare Access service token.'
	}
});
