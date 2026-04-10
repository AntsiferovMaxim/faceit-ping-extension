import { measurePing } from '@/utils/ping';
import { FACEIT_REGIONS } from '@/utils/servers';
import { setPingData } from '@/utils/storage';

const ALARM_NAME = 'faceit-ping';
const ALARM_PERIOD_MINUTES = 1;

async function measureAll() {
  const results = await Promise.all(
    FACEIT_REGIONS.map(async (region) => ({
      regionId: region.id,
      latency: await measurePing(region.pingUrl),
      measuredAt: Date.now(),
    })),
  );

  await setPingData({
    regions: results,
    lastMeasuredAt: Date.now(),
  });
}

export default defineBackground(() => {
  measureAll();

  browser.alarms.create(ALARM_NAME, {
    periodInMinutes: ALARM_PERIOD_MINUTES,
  });

  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) measureAll();
  });
});
