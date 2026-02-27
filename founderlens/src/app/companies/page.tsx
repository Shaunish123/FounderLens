"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import {
  ColumnDef,
  FilterFn,
  SortingState,
  ColumnFiltersState,
  RowSelectionState,
  Column,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  useReactTable,
} from "@tanstack/react-table";
import {
  Building2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Sparkles,
  ChevronDown,
  ListPlus,
  Download,
  X,
  Check,
  PlusCircle,
  Search,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { useCompanies, useLists, useThesis } from "@/lib/context";
import mockCompanies from "@/data/mockCompanies.json";
import { Company } from "@/lib/types";
import { scoreCompanyAgainstThesis, getScoreColor } from "@/lib/scoring";

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
//  Custom faceted filter function for TanStack
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const facetedFilter: FilterFn<Company> = (row, columnId, filterValues: string[]) => {
  if (!filterValues || filterValues.length === 0) return true;
  return filterValues.includes(row.getValue(columnId));
};

// Extend TanStack filter registry
declare module "@tanstack/react-table" {
  interface FilterFns {
    faceted: FilterFn<Company>;
  }
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
//  Faceted Filter Popover Component
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function FacetedFilter({
  title,
  column,
}: {
  title: string;
  column: Column<Company, unknown> | undefined;
}) {
  if (!column) return null;
  const facets = column.getFacetedUniqueValues();
  const selected = new Set<string>((column.getFilterValue() as string[]) ?? []);
  const options = Array.from(facets.keys()).sort();

  const toggle = (value: string) => {
    const next = new Set(selected);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    column.setFilterValue(next.size > 0 ? Array.from(next) : undefined);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 border-dashed border-zinc-700 bg-transparent text-xs hover:bg-zinc-800/50"
        >
          <PlusCircle className="mr-2 h-3.5 w-3.5" />
          {title}
          {selected.size > 0 && (
            <>
              <Separator orientation="vertical" className="mx-2 h-3.5 bg-zinc-700" />
              <Badge
                variant="secondary"
                className="rounded-sm px-1 font-normal text-[10px] bg-zinc-800"
              >
                {selected.size}
              </Badge>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-48 p-1.5 bg-zinc-950 border-zinc-800"
        align="start"
      >
        {options.map((option) => {
          const active = selected.has(option);
          return (
            <div
              key={option}
              role="button"
              tabIndex={0}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm cursor-pointer select-none hover:bg-zinc-800 transition-colors"
              onClick={() => toggle(option)}
              onKeyDown={(e) => e.key === "Enter" && toggle(option)}
            >
              <div
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                  active
                    ? "bg-primary border-primary"
                    : "border-zinc-600 bg-transparent"
                }`}
              >
                {active && <Check className="h-3 w-3 text-primary-foreground" />}
              </div>
              <span className="flex-1 truncate">{option}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {facets.get(option)}
              </span>
            </div>
          );
        })}
        {selected.size > 0 && (
          <>
            <Separator className="my-1 bg-zinc-800" />
            <button
              className="w-full rounded-md px-2 py-1.5 text-center text-xs text-muted-foreground hover:bg-zinc-800 hover:text-foreground transition-colors"
              onClick={() => column.setFilterValue(undefined)}
            >
              Clear filters
            </button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
//  Main Page
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function CompaniesPage() {
  const { companies: savedCompanies, saveCompany, updateCompany } = useCompanies();
  const { lists, addToList } = useLists();
  const { thesis } = useThesis();

  // Track which company IDs are currently being enriched
  const [enrichingIds, setEnrichingIds] = useState<Set<string>>(new Set());
  const enrichingRef = useRef<Set<string>>(new Set());

  // Table state
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  // Merge saved (from localStorage) + mock companies (deduped by id)
  const data = useMemo<Company[]>(() => {
    const saved = savedCompanies ?? [];
    const mock = (mockCompanies as Company[]).filter(
      (m) => !saved.some((s) => s.id === m.id)
    );
    return [...saved, ...mock];
  }, [savedCompanies]);

  const isSaved = useCallback(
    (id: string) => (savedCompanies ?? []).some((c) => c.id === id),
    [savedCompanies]
  );

  // ── Enrich a single company via /api/enrich ──
  const handleEnrichCompany = useCallback(
    async (company: Company) => {
      if (enrichingRef.current.has(company.id)) return;
      // Persist to saved list so updateCompany works
      if (!isSaved(company.id)) saveCompany(company);
      // Mark as enriching
      enrichingRef.current.add(company.id);
      setEnrichingIds(new Set(enrichingRef.current));
      updateCompany(company.id, { enrichedData: { ...company.enrichedData, status: "enriching" } });
      try {
        const res = await fetch("/api/enrich", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: company.website,
            companyName: company.name,
            sector: company.sector,
            stage: company.stage,
            location: company.location,
            description: company.description ?? "",
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Enrichment failed");
        updateCompany(company.id, {
          enrichedData: {
            status: "complete",
            summary: data.summary,
            whatTheyDo: data.whatTheyDo,
            signals: data.signals,
            signalLinks: data.signalLinks,
            score: data.score,
            scoreReasoning: data.scoreReasoning,
            timeline: data.timeline,
            enrichedAt: new Date().toISOString(),
            lastEnrichedAt: new Date().toISOString(),
          },
        });
      } catch {
        updateCompany(company.id, { enrichedData: { ...company.enrichedData, status: "error" } });
      } finally {
        enrichingRef.current.delete(company.id);
        setEnrichingIds(new Set(enrichingRef.current));
      }
    },
    [isSaved, saveCompany, updateCompany]
  );

  // ── Column definitions ──
  const columns = useMemo<ColumnDef<Company>[]>(
    () => [
      // â”€â”€ Select â”€â”€
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
            aria-label="Select all"
            className="border-zinc-600"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
            aria-label="Select row"
            className="border-zinc-600"
            onClick={(e) => e.stopPropagation()}
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40,
      },
      // â”€â”€ Name + Website â”€â”€
      {
        accessorKey: "name",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 hover:bg-zinc-800 font-medium"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Company
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3 w-3" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3 w-3" />
            ) : (
              <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => (
          <Link
            href={`/companies/${row.original.id}`}
            className="flex items-center gap-3 group"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-800 group-hover:bg-zinc-700 transition-colors">
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-tight group-hover:text-primary transition-colors">
                {row.original.name}
              </p>
              <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                {row.original.website.replace(/^https?:\/\//, "")}
              </p>
            </div>
          </Link>
        ),
      },
      // â”€â”€ Website (standalone) â”€â”€
      {
        accessorKey: "website",
        header: "Website",
        cell: ({ row }) => (
          <a
            href={row.original.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline hover:text-foreground transition-colors truncate max-w-[140px] block"
            onClick={(e) => e.stopPropagation()}
          >
            {row.original.website.replace(/^https?:\/\//, "")}
          </a>
        ),
        enableSorting: false,
      },
      // â”€â”€ Sector (faceted filter) â”€â”€
      {
        accessorKey: "sector",
        header: "Sector",
        cell: ({ row }) => (
          <Badge
            variant="secondary"
            className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/20 whitespace-nowrap"
          >
            {row.original.sector}
          </Badge>
        ),
        filterFn: "faceted",
      },
      // â”€â”€ Stage (faceted filter) â”€â”€
      {
        accessorKey: "stage",
        header: "Stage",
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className="text-xs border-zinc-700 whitespace-nowrap"
          >
            {row.original.stage}
          </Badge>
        ),
        filterFn: "faceted",
      },
      // â”€â”€ Location â”€â”€
      {
        accessorKey: "location",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 hover:bg-zinc-800 font-medium"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Location
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3 w-3" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3 w-3" />
            ) : (
              <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
            )}
          </Button>
        ),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground whitespace-nowrap">
            {row.original.location}
          </span>
        ),
      },
      // â”€â”€ Thesis Score â”€â”€
      {
        id: "score",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 hover:bg-zinc-800 font-medium"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Score
            {column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-3 w-3" />
            ) : column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-3 w-3" />
            ) : (
              <ArrowUpDown className="ml-2 h-3 w-3 opacity-50" />
            )}
          </Button>
        ),
        accessorFn: (row) => scoreCompanyAgainstThesis(row, thesis).percentage,
        cell: ({ getValue }) => {
          const score = getValue() as number;
          return (
            <div className="flex items-center gap-2">
              <span
                className={`text-sm font-bold tabular-nums w-6 text-right ${getScoreColor(score)}`}
              >
                {score}
              </span>
              {/* mini progress bar */}
              <div className="h-1.5 w-12 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-current transition-all"
                  style={{
                    width: `${score}%`,
                    color: "inherit",
                    backgroundColor:
                      score >= 75
                        ? "#34d399"
                        : score >= 50
                        ? "#fbbf24"
                        : score >= 25
                        ? "#fb923c"
                        : "#f87171",
                  }}
                />
              </div>
            </div>
          );
        },
        sortingFn: "basic",
      },
      // ── Enrichment Status + inline Enrich button ──
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const company = row.original;
          const s = company.enrichedData?.status;
          const isEnriching = enrichingIds.has(company.id);
          if (isEnriching)
            return (
              <Badge className="text-xs bg-amber-500/10 text-amber-400 border-amber-500/20 whitespace-nowrap">
                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                Enriching…
              </Badge>
            );
          if (s === "complete")
            return (
              <Badge className="text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/20 whitespace-nowrap">
                <Sparkles className="mr-1 h-3 w-3" />
                Enriched
              </Badge>
            );
          if (s === "error")
            return (
              <button
                className="text-xs text-red-400 underline-offset-4 hover:underline"
                onClick={(e) => { e.stopPropagation(); handleEnrichCompany(company); }}
              >
                Failed — retry
              </button>
            );
          return (
            <button
              className="flex items-center gap-1 text-xs text-muted-foreground border border-zinc-700 rounded-md px-2 py-1 hover:bg-zinc-800 hover:text-foreground transition-colors whitespace-nowrap"
              onClick={(e) => { e.stopPropagation(); handleEnrichCompany(company); }}
            >
              <Sparkles className="h-3 w-3" />
              Enrich
            </button>
          );
        },
        enableSorting: false,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [thesis, enrichingIds]
  );

  // â”€â”€ Table instance â”€â”€
  const table = useReactTable({
    data,
    columns,
    state: { rowSelection, columnFilters, globalFilter, sorting },
    filterFns: { faceted: facetedFilter },
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    globalFilterFn: (row, _colId, value) => {
      const q = String(value).toLowerCase();
      return (
        row.original.name.toLowerCase().includes(q) ||
        row.original.website.toLowerCase().includes(q) ||
        row.original.sector.toLowerCase().includes(q) ||
        row.original.stage.toLowerCase().includes(q) ||
        row.original.location.toLowerCase().includes(q)
      );
    },
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedCompanies = selectedRows.map((r) => r.original);
  const hasActiveFilters = columnFilters.length > 0 || globalFilter.trim() !== "";
  const selectedPending = selectedCompanies.filter((c) => c.enrichedData?.status !== "complete");

  const handleEnrichSelected = () => {
    selectedPending.forEach((c) => handleEnrichCompany(c));
  };

  // â”€â”€ Export helpers â”€â”€
  const doExport = async (companies: Company[]) => {
    const { utils, writeFile } = await import("xlsx");
    const rows = companies.map((c) => ({
      Name: c.name,
      Website: c.website,
      Sector: c.sector,
      Stage: c.stage,
      Location: c.location,
      "Thesis Score": scoreCompanyAgainstThesis(c, thesis).percentage,
      Status: c.enrichedData?.status ?? "pending",
      Summary: c.enrichedData?.summary ?? "",
      Signals: (c.enrichedData?.signals ?? []).join(", "),
    }));
    const ws = utils.json_to_sheet(rows);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "Companies");
    writeFile(wb, `signalscout-${Date.now()}.xlsx`);
  };

  const handleExportSelected = async () => {
    await doExport(selectedCompanies);
    setRowSelection({});
  };

  const handleExportAll = async () => {
    await doExport(table.getFilteredRowModel().rows.map((r) => r.original));
  };

  // â”€â”€ Add to list â”€â”€
  const handleAddToList = (listId: string) => {
    selectedCompanies.forEach((c) => {
      if (!isSaved(c.id)) saveCompany(c);
      addToList(listId, c.id);
    });
    setRowSelection({});
  };

  const filteredCount = table.getFilteredRowModel().rows.length;

  return (
    <div className="space-y-4">
      {/* â”€â”€ Header â”€â”€ */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Companies
          </h1>
          <p className="text-sm text-muted-foreground">
            {filteredCount === data.length
              ? `${data.length} companies`
              : `${filteredCount} of ${data.length} companies`}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="border-zinc-800 hover:bg-zinc-800/50"
          onClick={handleExportAll}
        >
          <Download className="mr-2 h-3.5 w-3.5" />
          Export All
        </Button>
      </div>

      {/* â”€â”€ Toolbar: Search + Faceted Filters â”€â”€ */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Real-time search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search companies..."
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="h-9 w-[240px] pl-9 bg-zinc-950 border-zinc-800 text-sm placeholder:text-muted-foreground/60"
            />
          </div>

          {/* Faceted: Sector */}
          <FacetedFilter title="Sector" column={table.getColumn("sector")} />

          {/* Faceted: Stage */}
          <FacetedFilter title="Stage" column={table.getColumn("stage")} />

          {/* Clear all active filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => {
                setColumnFilters([]);
                setGlobalFilter("");
              }}
            >
              Reset filters
              <X className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {/* â”€â”€ Bulk Actions bar â”€â”€ */}
        {selectedRows.length > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-primary/40 bg-primary/5 px-4 py-2.5 animate-in slide-in-from-bottom-2 duration-200">
            <span className="text-sm font-semibold text-primary tabular-nums">
              {selectedRows.length} selected
            </span>
            <Separator orientation="vertical" className="h-4 bg-zinc-700" />
            <div className="flex items-center gap-2">
              {/* Add to List */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 border-zinc-700 bg-transparent text-xs hover:bg-zinc-800/60"
                  >
                    <ListPlus className="mr-1.5 h-3.5 w-3.5" />
                    Add to List
                    <ChevronDown className="ml-1.5 h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-52 bg-zinc-950 border-zinc-800"
                  align="start"
                >
                  {lists.length === 0 ? (
                    <div className="px-3 py-3 text-xs text-muted-foreground text-center">
                      No lists yet.{" "}
                      <Link href="/lists" className="text-primary underline-offset-4 hover:underline">
                        Create one
                      </Link>
                    </div>
                  ) : (
                    lists.map((list) => (
                      <DropdownMenuItem
                        key={list.id}
                        className="cursor-pointer"
                        onClick={() => handleAddToList(list.id)}
                      >
                        <span className="flex-1 truncate">{list.name}</span>
                        <span className="ml-3 text-xs tabular-nums text-muted-foreground">
                          {list.companyIds.length}
                        </span>
                      </DropdownMenuItem>
                    ))
                  )}
                  <DropdownMenuSeparator className="bg-zinc-800" />
                  <DropdownMenuItem asChild className="cursor-pointer text-xs">
                    <Link href="/lists">
                      <PlusCircle className="mr-2 h-3.5 w-3.5" />
                      Create new list
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Enrich selected */}
              {selectedPending.length > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 border-zinc-700 bg-transparent text-xs hover:bg-zinc-800/60"
                  onClick={handleEnrichSelected}
                >
                  <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  Enrich ({selectedPending.length})
                </Button>
              )}

              {/* Export selected */}
              <Button
                size="sm"
                variant="outline"
                className="h-7 border-zinc-700 bg-transparent text-xs hover:bg-zinc-800/60"
                onClick={handleExportSelected}
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Export ({selectedRows.length})
              </Button>
            </div>

            {/* Dismiss */}
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
              onClick={() => setRowSelection({})}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* â”€â”€ Data Table â”€â”€ */}
      <div className="rounded-lg border border-zinc-800 overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow
                key={hg.id}
                className="border-zinc-800 hover:bg-transparent"
              >
                {hg.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{ width: header.getSize() }}
                    className="h-10 bg-zinc-900/80 text-xs font-medium text-muted-foreground"                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="border-zinc-800 hover:bg-zinc-900/40 cursor-pointer transition-colors duration-150"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3 text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center text-sm text-muted-foreground"
                >
                  {hasActiveFilters
                    ? "No companies match your current filters."
                    : "No companies yet. Start by adding one."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-1 py-2 text-xs text-muted-foreground">
        <span>
          {table.getFilteredRowModel().rows.length} of {data.length} companies
          {selectedRows.length > 0 && ` · ${selectedRows.length} selected`}
        </span>
        {sorting.length > 0 && (
          <span>
            Sorted by{" "}
            {sorting.map((s) => `${s.id} (${s.desc ? "desc" : "asc"})`).join(", ")}
          </span>
        )}
      </div>
    </div>
  );
}