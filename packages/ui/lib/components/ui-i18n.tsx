import * as React from "react";

type Messages = Record<string, string>;

const fallbackMessages: Messages = {
  "ui.table.noDataTitle": "No Data",
  "ui.table.noDataText": "There is no data to export.",
  "ui.table.noSelectionTitle": "No Selection",
  "ui.table.noSelectionText": "Please select at least one row to delete.",
  "ui.table.searchPlaceholder": "Search data...",
  "ui.table.download": "Download",
  "ui.table.exportPdf": "Export as PDF",
  "ui.table.exportExcel": "Export as Excel",
  "ui.table.selectAll": "Select all",
  "ui.table.deselectAll": "Deselect all",
  "ui.table.delete": "Delete",
  "ui.table.noResultsTitle": "No results found",
  "ui.table.noResultsText":
    "We couldn't find what you're looking for. Try adjusting your search or filters.",
  "ui.table.pagination": "Pagination",
  "ui.table.showingRange": "Showing {from} to {to} of {total}",
  "ui.table.perPage": "{count} per page",
  "ui.table.selectedCount": "{count} Selected",
  "ui.table.previous": "Prev",
  "ui.table.next": "Next",
  "ui.table.confirmDeletion": "Confirm Deletion",
  "ui.table.confirmDeletionText":
    "Are you sure you want to delete {count} selected row(s)? This action cannot be undone.",
  "ui.table.ok": "OK",
  "ui.table.cancel": "Cancel",
};

const UiMessagesContext = React.createContext<Messages | null>(null);

export function UiMessagesProvider({
  messages,
  children,
}: {
  messages?: Messages;
  children: React.ReactNode;
}) {
  const value = React.useMemo(
    () => ({ ...fallbackMessages, ...(messages ?? {}) }),
    [messages],
  );

  return (
    <UiMessagesContext.Provider value={value}>
      {children}
    </UiMessagesContext.Provider>
  );
}

export function useUiTranslation() {
  const messages = React.useContext(UiMessagesContext) ?? fallbackMessages;

  return React.useCallback(
    (key: string, params?: Record<string, string | number>) => {
      const template = messages[key] ?? fallbackMessages[key] ?? key;
      if (!params) return template;
      return template.replace(/\{(\w+)\}/g, (match, name: string) =>
        Object.prototype.hasOwnProperty.call(params, name)
          ? String(params[name])
          : match,
      );
    },
    [messages],
  );
}
