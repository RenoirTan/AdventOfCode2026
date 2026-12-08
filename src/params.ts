import { defineParams } from '@sveltejs/kit/params';

export const params = defineParams({
  day(value) {
    return /^(0[1-9]|1[0-2]|[1-9])$/.test(value) ? value : undefined;
  }
});
