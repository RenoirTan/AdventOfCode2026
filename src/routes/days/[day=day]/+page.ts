import { error, redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
  if (!/^(0[1-9]|1[0-2]|[1-9])$/.test(params.day)) error(404, 'Not found');
  if (params.day.length === 1) redirect(307, `/days/0${params.day}`);
};
