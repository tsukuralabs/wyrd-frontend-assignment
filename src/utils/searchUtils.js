import {
  STATUS_LABELS,
  buildPeopleAndClientMaps,
  formatDueDate,
} from './attentionUtils';

/**
 * Normalizes work items, clients, and team members from data JSON files into
 * a single searchable index for autocomplete and full-page search.
 */
export function buildSearchIndex(workData, peopleData) {
  const items = workData?.items ?? [];
  const people = peopleData?.people ?? [];
  const clients = peopleData?.clients ?? [];
  const { peopleMap } = buildPeopleAndClientMaps(peopleData);

  const clientCountMap = new Map();
  const personCountMap = new Map();

  for (const item of items) {
    clientCountMap.set(item.client, (clientCountMap.get(item.client) ?? 0) + 1);
    for (const initials of item.owners ?? []) {
      personCountMap.set(initials, (personCountMap.get(initials) ?? 0) + 1);
    }
  }

  const workEntries = items.map((item) => {
    const ownerNames = (item.owners ?? [])
      .map((initials) => peopleMap.get(initials)?.name ?? initials)
      .join(' ');
    const statusLabel = STATUS_LABELS[item.status] || item.status;
    const dueLabel = formatDueDate(item.due);

    return {
      key: `work-${item.id}`,
      id: item.id,
      category: 'Work Item',
      title: item.title,
      subtitle: `${item.id} · ${item.client} (${item.brand}) · ${item.type}`,
      idLower: item.id.toLowerCase(),
      titleLower: item.title.toLowerCase(),
      searchText: [
        item.id,
        item.title,
        item.client,
        item.brand,
        item.type,
        item.status,
        statusLabel,
        item.priority,
        dueLabel,
        ...(item.owners ?? []),
        ownerNames,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase(),
      raw: item,
    };
  });

  const clientEntries = clients.map((client) => {
    const count = clientCountMap.get(client.name) ?? 0;
    const brandsText = (client.brands ?? []).join(' · ');

    return {
      key: `client-${client.name}`,
      id: client.name,
      category: 'Client',
      title: client.name,
      subtitle: brandsText
        ? `${brandsText} · ${count} deliverables`
        : `${count} deliverables`,
      idLower: client.name.toLowerCase(),
      titleLower: client.name.toLowerCase(),
      count,
      searchText: [client.name, ...(client.brands ?? []), 'client']
        .join(' ')
        .toLowerCase(),
      raw: client,
    };
  });

  const personEntries = people.map((person) => {
    const count = personCountMap.get(person.initials) ?? 0;

    return {
      key: `person-${person.initials}`,
      id: person.initials,
      category: 'Person',
      title: person.name,
      subtitle: `${person.initials} · ${person.role} · ${count} assigned`,
      idLower: person.initials.toLowerCase(),
      titleLower: person.name.toLowerCase(),
      count,
      searchText: [person.name, person.initials, person.role, 'owner', 'team']
        .join(' ')
        .toLowerCase(),
      raw: person,
    };
  });

  return [...clientEntries, ...personEntries, ...workEntries];
}

/**
 * Ranks normalized search entries with prefix/ID matches first, then title
 * substring matches, then broader field matches.
 */
export function rankSearchResults(indexedData, rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const prefixMatches = [];
  const titleMatches = [];
  const otherMatches = [];

  for (const entry of indexedData) {
    if (entry.titleLower.startsWith(q) || entry.idLower.startsWith(q)) {
      prefixMatches.push(entry);
    } else if (entry.titleLower.includes(q)) {
      titleMatches.push(entry);
    } else if (entry.searchText.includes(q)) {
      otherMatches.push(entry);
    }
  }

  return [...prefixMatches, ...titleMatches, ...otherMatches];
}

