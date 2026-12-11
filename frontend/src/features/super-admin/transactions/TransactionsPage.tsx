import { useCallback, useState } from "react";
import { useSearchParams } from "react-router";
import { CreditCard, Download, X } from "lucide-react";
import { FormField } from "@/components/form/FormField";
import { SelectInput } from "@/components/form/SelectInput";
import { TextInput } from "@/components/form/TextInput";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable, type Column } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";
import { TableToolbar } from "@/components/table/TableToolbar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState } from "@/components/ui/DataStates";
import { useAsync } from "@/hooks/useAsync";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePermissions } from "@/hooks/usePermissions";
import { useToast } from "@/hooks/useToast";
import { getErrorMessage } from "@/services/api/apiError";
import { transactionService } from "@/services/platform/transactionService";
import type {
  PaymentMethod,
  Transaction,
  TransactionStatus,
} from "@/types/billing";
import { downloadCsv } from "@/utils/csv";
import { formatCurrency, formatDateTime } from "@/utils/format";
import { StatusBadge } from "../components/StatusBadge";
import {
  PAYMENT_METHOD_LABELS,
  TRANSACTION_STATUS,
  toOptions,
} from "../platformOptions";
import { SUPER_ADMIN_CRUMB } from "../superAdminNav";
import { TransactionDrawer } from "./TransactionDrawer";

/**
 * Set 02, screen 8: payment ledger with filters for date, company, method and status.
 * Clicking a row opens its details in a side drawer. The open transaction is kept
 * in the URL (?id=TXN-...), so links from search open it directly.
 */

const PAGE_SIZE = 10;

interface Filters {
  status: TransactionStatus | "";
  method: PaymentMethod | "";
  companyId: string;
  dateFrom: string;
  dateTo: string;
}

const NO_FILTERS: Filters = {
  status: "",
  method: "",
  companyId: "",
  dateFrom: "",
  dateTo: "",
};

export function TransactionsPage() {
  const { can } = usePermissions();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  const openTransactionId = searchParams.get("id");
  const debouncedSearch = useDebouncedValue(search);
  const hasFilters =
    search !== "" || Object.values(filters).some((value) => value !== "");

  const loadTransactions = useCallback(
    () =>
      transactionService.list({
        search: debouncedSearch,
        ...filters,
        page,
        pageSize: PAGE_SIZE,
      }),
    [debouncedSearch, filters, page],
  );
  const { data, isLoading, error, reload } = useAsync(loadTransactions);
  const loadCompanies = useCallback(
    () => transactionService.companyOptions(),
    [],
  );
  const { data: companies = [] } = useAsync(loadCompanies);

  // The drawer loads its record by id (it may not be on the current page).
  const loadOpenTransaction = useCallback(
    () =>
      openTransactionId
        ? transactionService.get(openTransactionId)
        : Promise.resolve(null),
    [openTransactionId],
  );
  const { data: openTransaction = null, reload: reloadOpen } =
    useAsync(loadOpenTransaction);

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  function openDrawer(transaction: Transaction | null) {
    setSearchParams(transaction ? { id: transaction.id } : {}, {
      replace: true,
    });
  }

  async function handleExport() {
    setIsExporting(true);
    try {
      const rows = await transactionService.exportAll({
        search: debouncedSearch,
        ...filters,
      });
      downloadCsv(
        "transactions-ledger.csv",
        [
          "Transaction ID",
          "Date",
          "Company",
          "Invoice",
          "Method",
          "Details",
          "Amount (PKR)",
          "Status",
          "Gateway reference",
        ],
        rows.map((txn) => [
          txn.id,
          formatDateTime(txn.createdAt),
          txn.companyName,
          txn.invoiceNumber,
          PAYMENT_METHOD_LABELS[txn.method],
          txn.methodDetail,
          txn.amount,
          TRANSACTION_STATUS[txn.status].label,
          txn.gatewayReference,
        ]),
      );
      toast.success(`${rows.length} transactions exported.`);
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setIsExporting(false);
    }
  }

  const columns: Column<Transaction>[] = [
    {
      header: "Transaction ID",
      cell: (txn) => <span className="font-mono text-mono-sm">{txn.id}</span>,
    },
    {
      header: "Date",
      cell: (txn) => (
        <span className="whitespace-nowrap">
          {formatDateTime(txn.createdAt)}
        </span>
      ),
    },
    { header: "Company", cell: (txn) => txn.companyName },
    {
      header: "Method",
      cell: (txn) => (
        <div className="flex flex-col">
          <span>{PAYMENT_METHOD_LABELS[txn.method]}</span>
          <span className="text-body-sm text-on-surface-variant">
            {txn.methodDetail}
          </span>
        </div>
      ),
    },
    {
      header: "Amount",
      cell: (txn) => formatCurrency(txn.amount),
      className: "text-right whitespace-nowrap",
    },
    {
      header: "Status",
      cell: (txn) => (
        <StatusBadge status={txn.status} styles={TRANSACTION_STATUS} />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        breadcrumbs={[SUPER_ADMIN_CRUMB, { label: "Transactions" }]}
        title="Transactions"
        description="Payment ledger across cards, bank transfers, JazzCash, Easypaisa and Raast. Click a row for details."
        actions={
          can("transactions", "export") && (
            <Button
              variant="secondary"
              isLoading={isExporting}
              leftIcon={<Download className="size-4" aria-hidden="true" />}
              onClick={handleExport}
            >
              Export Ledger
            </Button>
          )
        }
      />

      <Card padding="none">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchPlaceholder="Search transaction ID, company or invoice…"
        >
          <SelectInput
            aria-label="Filter by status"
            placeholder="All statuses"
            options={toOptions(TRANSACTION_STATUS)}
            value={filters.status}
            onChange={(event) =>
              updateFilter(
                "status",
                event.target.value as TransactionStatus | "",
              )
            }
          />
          <SelectInput
            aria-label="Filter by payment method"
            placeholder="All methods"
            options={toOptions(PAYMENT_METHOD_LABELS)}
            value={filters.method}
            onChange={(event) =>
              updateFilter("method", event.target.value as PaymentMethod | "")
            }
          />
          <SelectInput
            aria-label="Filter by company"
            placeholder="All companies"
            options={companies.map((company) => ({
              value: company.id,
              label: company.name,
            }))}
            value={filters.companyId}
            onChange={(event) => updateFilter("companyId", event.target.value)}
          />
        </TableToolbar>

        <div className="flex flex-wrap items-end gap-3 border-b border-outline-variant px-4 py-3">
          <div className="w-44">
            <FormField label="From date" htmlFor="txn-from">
              <TextInput
                id="txn-from"
                type="date"
                value={filters.dateFrom}
                max={filters.dateTo || undefined}
                onChange={(event) =>
                  updateFilter("dateFrom", event.target.value)
                }
              />
            </FormField>
          </div>
          <div className="w-44">
            <FormField label="To date" htmlFor="txn-to">
              <TextInput
                id="txn-to"
                type="date"
                value={filters.dateTo}
                min={filters.dateFrom || undefined}
                onChange={(event) => updateFilter("dateTo", event.target.value)}
              />
            </FormField>
          </div>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<X className="size-4" aria-hidden="true" />}
              onClick={() => {
                setSearch("");
                setFilters(NO_FILTERS);
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          )}
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <>
            <DataTable
              caption="Payment transactions"
              columns={columns}
              rows={data?.items ?? []}
              getRowId={(txn) => txn.id}
              isLoading={isLoading}
              onRowClick={openDrawer}
              selectedRowId={openTransactionId ?? undefined}
              emptyState={
                <EmptyState
                  icon={CreditCard}
                  title="No transactions found"
                  message="Try a different search, date range or filter."
                />
              }
            />
            {data && data.total > 0 && (
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={data.total}
                onPageChange={setPage}
                itemLabel="transactions"
              />
            )}
          </>
        )}
      </Card>

      <TransactionDrawer
        transaction={openTransaction}
        onClose={() => openDrawer(null)}
        onChanged={() => {
          reload();
          reloadOpen();
        }}
      />
    </>
  );
}
