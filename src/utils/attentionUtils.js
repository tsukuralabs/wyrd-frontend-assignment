const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const STATUS_LABELS = {
  todo: 'TO DO',
  in_progress: 'IN PROGRESS',
  client_review: 'CLIENT REVIEW',
  blocked: 'BLOCKED',
  done: 'DONE',
};

const PRIORITY_RANK = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

/**
 * Formats an ISO date string (YYYY-MM-DD) as "Nov 17".
 */
export function formatDueDate(isoDate) {
  if (!isoDate) return '—';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [, month, day] = parts;
  return `${MONTHS[month - 1] ?? ''} ${day}`.trim();
}

/**
 * Returns whole-day difference (due - today) in days. Negative means overdue.
 */
export function getDayDiff(dueDate, today) {
  if (!dueDate || !today) return null;
  const dueMs = Date.parse(`${dueDate}T00:00:00Z`);
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  if (Number.isNaN(dueMs) || Number.isNaN(todayMs)) return null;
  return Math.round((dueMs - todayMs) / 86400000);
}

/**
 * Builds fast lookup maps from people-and-clients.json.
 */
export function buildPeopleAndClientMaps(peopleAndClients) {
  const peopleMap = new Map();
  const clientsMap = new Map();

  for (const person of peopleAndClients?.people ?? []) {
    peopleMap.set(person.initials, person);
  }

  for (const client of peopleAndClients?.clients ?? []) {
    clientsMap.set(client.name, client);
  }

  return { peopleMap, clientsMap };
}

/**
 * Determines why a work item requires manager attention.
 */
export function getAttentionFlags(item, today) {
  const isDone = item.status === 'done';
  const isOverdue = !isDone && Boolean(item.due) && item.due < today;
  const isBlocked = !isDone && item.status === 'blocked';
  const isUrgent = !isDone && item.priority === 'urgent';
  const isDueToday = !isDone && item.due === today;

  return {
    isDone,
    isOverdue,
    isBlocked,
    isUrgent,
    isDueToday,
    needsAttention: isOverdue || isBlocked || isUrgent,
  };
}

/**
 * Scores an attention item so the most critical items appear first
 * (overdue + blocked/urgent/high first, then remaining overdue, blocked, urgent).
 */
function getAttentionScore(item, today) {
  const { isOverdue, isBlocked, isUrgent } = getAttentionFlags(item, today);
  const priorityScore = PRIORITY_RANK[item.priority] ?? 0;

  let score = 0;
  if (isOverdue) score += 100;
  if (isBlocked) score += 80;
  if (isUrgent) score += 40;
  score += priorityScore * 10;

  return score;
}

/**
 * Filters and sorts work items that need immediate attention.
 */
export function getAttentionItems(items = [], today = '') {
  return items
    .filter((item) => getAttentionFlags(item, today).needsAttention)
    .sort((a, b) => {
      const scoreDiff = getAttentionScore(b, today) - getAttentionScore(a, today);
      if (scoreDiff !== 0) return scoreDiff;
      if (a.due !== b.due) return (a.due || '').localeCompare(b.due || '');
      return a.id.localeCompare(b.id);
    });
}

/**
 * Filters and sorts work items that are actively in progress or queued (to do).
 */
export function getInProgressItems(items = []) {
  return items
    .filter((item) => item.status === 'in_progress' || item.status === 'todo')
    .sort((a, b) => {
      if (a.due !== b.due) return (a.due || '').localeCompare(b.due || '');
      if (a.status !== b.status) return a.status === 'in_progress' ? -1 : 1;
      return a.id.localeCompare(b.id);
    });
}

/**
 * Filters and sorts active work items that are on track (not overdue, blocked, or urgent).
 */
export function getOnTrackItems(items = [], today = '') {
  return items
    .filter((item) => {
      const { isDone, isOverdue, isBlocked, isUrgent } = getAttentionFlags(
        item,
        today
      );
      return !isDone && !isOverdue && !isBlocked && !isUrgent;
    })
    .sort((a, b) => {
      if (a.due !== b.due) return (a.due || '').localeCompare(b.due || '');
      return a.id.localeCompare(b.id);
    });
}

/**
 * Filters and sorts completed (done) work items, most recent due date first.
 */
export function getDoneItems(items = []) {
  return items
    .filter((item) => item.status === 'done')
    .sort((a, b) => {
      if (a.due !== b.due) return (b.due || '').localeCompare(a.due || '');
      return a.id.localeCompare(b.id);
    });
}

/**
 * Filters a list of work items by selected Client and Owner dropdown values.
 */
export function filterByClientAndOwner(
  items = [],
  clientFilter = 'All',
  ownerFilter = 'All'
) {
  return items.filter((item) => {
    if (clientFilter !== 'All' && item.client !== clientFilter) return false;
    if (ownerFilter !== 'All' && !item.owners.includes(ownerFilter)) return false;
    return true;
  });
}

/**
 * Computes per-client workload breakdown ranked by at-risk items (overdue + blocked + urgent).
 */
export function getClientWorkloadStats(
  items = [],
  today = '',
  peopleData = {}
) {
  const { peopleMap, clientsMap } = buildPeopleAndClientMaps(peopleData);
  const map = new Map();

  for (const client of peopleData?.clients ?? []) {
    map.set(client.name, {
      name: client.name,
      brands: client.brands ?? [],
      total: 0,
      overdue: 0,
      blocked: 0,
      urgent: 0,
      atRisk: 0,
      inProgress: 0,
      clientReview: 0,
      todo: 0,
      done: 0,
      ownerSet: new Set(),
    });
  }

  for (const item of items) {
    if (!map.has(item.client)) {
      map.set(item.client, {
        name: item.client,
        brands: clientsMap.get(item.client)?.brands ?? [],
        total: 0,
        overdue: 0,
        blocked: 0,
        urgent: 0,
        atRisk: 0,
        inProgress: 0,
        clientReview: 0,
        todo: 0,
        done: 0,
        ownerSet: new Set(),
      });
    }

    const entry = map.get(item.client);
    const flags = getAttentionFlags(item, today);

    entry.total += 1;
    if (flags.isOverdue) entry.overdue += 1;
    if (flags.isBlocked) entry.blocked += 1;
    if (flags.isUrgent) entry.urgent += 1;
    if (flags.needsAttention) entry.atRisk += 1;
    if (item.status === 'in_progress') entry.inProgress += 1;
    if (item.status === 'client_review') entry.clientReview += 1;
    if (item.status === 'todo') entry.todo += 1;
    if (item.status === 'done') entry.done += 1;

    for (const initials of item.owners ?? []) {
      entry.ownerSet.add(initials);
    }
  }

  return Array.from(map.values())
    .map((entry) => {
      const owners = resolveOwners(Array.from(entry.ownerSet), peopleMap);
      const activeShare = entry.total
        ? Math.round(((entry.inProgress + entry.done) / entry.total) * 100)
        : 0;

      return {
        ...entry,
        owners,
        completionPct: entry.total
          ? Math.round((entry.done / entry.total) * 100)
          : 0,
        progressPct: Math.min(100, Math.max(12, activeShare)),
      };
    })
    .sort((a, b) => {
      if (b.atRisk !== a.atRisk) return b.atRisk - a.atRisk;
      if (b.blocked !== a.blocked) return b.blocked - a.blocked;
      if (b.overdue !== a.overdue) return b.overdue - a.overdue;
      return b.total - a.total;
    });
}

/**
 * Filters work items for the main dashboard using status, client, owner,
 * More Filters (type, brand, priority), and optional quick-filter pill.
 */
export function filterMainWorkItems(
  items = [],
  today = '',
  {
    status = 'all',
    client = 'All',
    owner = 'All',
    type = 'All',
    brand = 'All',
    priority = 'All',
    quickFilter = null,
  } = {}
) {
  return items.filter((item) => {
    if (status !== 'all' && item.status !== status) return false;
    if (client && client !== 'All' && item.client !== client) return false;
    if (owner !== 'All' && !item.owners.includes(owner)) return false;
    if (type !== 'All' && item.type !== type) return false;
    if (brand !== 'All' && item.brand !== brand) return false;
    if (priority !== 'All' && item.priority !== priority) return false;

    if (quickFilter) {
      const isDone = item.status === 'done';
      if (quickFilter === 'overdue' && (isDone || !item.due || item.due >= today)) {
        return false;
      }
      if (quickFilter === 'blocked' && item.status !== 'blocked') {
        return false;
      }
      if (quickFilter === 'urgent' && (isDone || item.priority !== 'urgent')) {
        return false;
      }
      if (quickFilter === 'in_progress' && item.status !== 'in_progress') {
        return false;
      }
    }

    return true;
  });
}

/**
 * Groups filtered work items by Status, Client, or Due Date for the main dashboard.
 */
export function buildWorkGroups(
  items = [],
  today = '',
  groupBy = 'Priority',
  hideDone = true
) {
  const visibleItems = hideDone
    ? items.filter((item) => item.status !== 'done')
    : items;

  const sortByDueAndId = (list) =>
    [...list].sort((a, b) => {
      if (a.due !== b.due) return (a.due || '').localeCompare(b.due || '');
      return a.id.localeCompare(b.id);
    });

  if (groupBy === 'Status') {
    const statusOrder = [
      { key: 'blocked', title: 'Blocked', tone: 'warning' },
      { key: 'client_review', title: 'Client Review', tone: 'warning' },
      { key: 'in_progress', title: 'In Progress', tone: 'success' },
      { key: 'todo', title: 'To Do', tone: 'neutral' },
      ...(!hideDone ? [{ key: 'done', title: 'Done', tone: 'neutral' }] : []),
    ];

    return statusOrder
      .map((group) => ({
        ...group,
        items: sortByDueAndId(
          visibleItems.filter((item) => item.status === group.key)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }

  if (groupBy === 'Client') {
    const map = new Map();
    for (const item of visibleItems) {
      if (!map.has(item.client)) map.set(item.client, []);
      map.get(item.client).push(item);
    }

    return Array.from(map.entries()).map(([clientName, clientItems]) => {
      const hasRisk = clientItems.some(
        (item) => getAttentionFlags(item, today).needsAttention
      );
      return {
        key: clientName,
        title: clientName,
        tone: hasRisk ? 'danger' : 'success',
        items: sortByDueAndId(clientItems),
      };
    });
  }

  if (groupBy === 'Due Date') {
    const buckets = [
      { key: 'overdue', title: 'Overdue', tone: 'danger', items: [] },
      { key: 'due_today', title: 'Due Today', tone: 'warning', items: [] },
      { key: 'this_week', title: 'Next 7 Days', tone: 'success', items: [] },
      { key: 'later', title: 'Later', tone: 'neutral', items: [] },
    ];

    for (const item of visibleItems) {
      const diff = getDayDiff(item.due, today);
      if (item.status !== 'done' && diff !== null && diff < 0) {
        buckets[0].items.push(item);
      } else if (diff === 0) {
        buckets[1].items.push(item);
      } else if (diff !== null && diff > 0 && diff <= 7) {
        buckets[2].items.push(item);
      } else {
        buckets[3].items.push(item);
      }
    }

    return buckets
      .map((bucket) => ({
        ...bucket,
        items: sortByDueAndId(bucket.items),
      }))
      .filter((bucket) => bucket.items.length > 0);
  }

  return [];
}

export const INTERNAL_NAV_LINKS = ['Admin', 'Hiring'];

export const PRODUCTION_STAGE_TYPES = {
  Shoots: ['Shoot Prep', 'Storyboard', 'Script'],
  Post: ['Offline Cut', 'Online Cut', 'Edit Feedback', 'Colour Grade', 'Sound Mix'],
  Deliveries: ['Final Delivery', 'Thumbnail', 'Caption Copy'],
};

/**
 * Returns the work items, eyebrow, and subtitle metadata for a sidebar navigation item.
 */
export function getNavScopedData(
  items = [],
  activeNav = 'All work',
  peopleData = {}
) {
  const clientMeta = (peopleData?.clients ?? []).find(
    (client) => client.name === activeNav
  );

  if (clientMeta) {
    return {
      scopeType: 'client',
      eyebrow: 'Client',
      subtitle: clientMeta.brands?.join(' · ') || '',
      items: items.filter((item) => item.client === clientMeta.name),
    };
  }

  const stageTypes = PRODUCTION_STAGE_TYPES[activeNav];
  if (stageTypes) {
    return {
      scopeType: 'stage',
      eyebrow: 'Production',
      subtitle: stageTypes.join(' · '),
      items: items.filter((item) => stageTypes.includes(item.type)),
    };
  }

  return {
    scopeType: 'all',
    eyebrow: 'Production',
    subtitle: '',
    items,
  };
}

/**
 * Resolves owner initials into readable "Name (Role)" strings from people-and-clients.json.
 */
export function resolveOwners(ownerInitials = [], peopleMap) {
  return ownerInitials.map((initials) => {
    const person = peopleMap?.get(initials);
    return person
      ? { initials, name: person.name, role: person.role }
      : { initials, name: initials, role: 'Team member' };
  });
}
