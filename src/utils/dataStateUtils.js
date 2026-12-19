export const DATA_STATES = [
  { key: 'normal', label: 'Normal' },
  { key: 'empty', label: 'Empty' },
  { key: 'overloaded', label: '5×' },
];

const EMPTY_PEOPLE_DATA = {
  people: [],
  clients: [],
};

function shiftIsoDate(isoDate, deltaDays) {
  if (!isoDate || !deltaDays) return isoDate;
  const ms = Date.parse(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(ms)) return isoDate;
  const shifted = new Date(ms + deltaDays * 86400000);
  return shifted.toISOString().slice(0, 10);
}

function buildOverloadedItems(items = [], today = '', multiplier = 5) {
  if (!items.length || multiplier <= 1) return items;

  const baseCount = items.length;
  const result = [...items];

  for (let batch = 1; batch < multiplier; batch += 1) {
    const phase = batch + 1;
    for (let i = 0; i < baseCount; i += 1) {
      const item = items[i];
      const match = /^([A-Z]+-)(\d+)$/.exec(item.id || '');
      const nextId = match
        ? `${match[1]}${Number(match[2]) + batch * baseCount}`
        : `${item.id}-${phase}`;

      // Keep overdue/upcoming/due-today classification intact so counts scale cleanly 5x
      let due = item.due;
      if (item.due) {
        if (item.status === 'done' || (today && item.due < today)) {
          due = shiftIsoDate(item.due, -batch);
        } else if (today && item.due > today) {
          due = shiftIsoDate(item.due, batch);
        }
      }

      result.push({
        ...item,
        id: nextId,
        title: `${item.title} (Phase ${phase})`,
        due,
      });
    }
  }

  return result;
}

/**
 * Returns { workData, peopleData } for the requested demo state:
 * 'normal' (1x), 'empty' (0 items), or 'overloaded' (5x items).
 */
export function getDataForState(dataState, baseWorkData, basePeopleData) {
  if (dataState === 'empty') {
    return {
      workData: {
        ...baseWorkData,
        items: [],
      },
      peopleData: EMPTY_PEOPLE_DATA,
    };
  }

  if (dataState === 'overloaded') {
    return {
      workData: {
        ...baseWorkData,
        items: buildOverloadedItems(baseWorkData.items, baseWorkData.today, 5),
      },
      peopleData: basePeopleData,
    };
  }

  return {
    workData: baseWorkData,
    peopleData: basePeopleData,
  };
}
