"use client";

import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { Building2, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCompanies } from "@/lib/context";
import mockCompanies from "@/data/mockCompanies.json";
import { Company } from "@/lib/types";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const router = useRouter();
  const { companies: savedCompanies } = useCompanies();
  const [query, setQuery] = useState("");

  const allCompanies = useMemo(() => {
    const saved = savedCompanies || [];
    const mock = (mockCompanies as Company[]).filter(
      (m) => !saved.some((s) => s.id === m.id)
    );
    return [...saved, ...mock];
  }, [savedCompanies]);

  const filtered = useMemo(() => {
    if (!query.trim()) return allCompanies.slice(0, 5);
    const q = query.toLowerCase();
    return allCompanies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
    );
  }, [query, allCompanies]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-zinc-800 bg-zinc-950 p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Search Companies</DialogTitle>
        </DialogHeader>
        <div className="flex items-center border-b border-zinc-800 px-4">
          <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            placeholder="Search companies, sectors, locations..."
            className="h-12 border-0 bg-transparent text-sm focus-visible:ring-0"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No companies found.
            </p>
          ) : (
            filtered.map((company) => (
              <button
                key={company.id}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors hover:bg-zinc-800/60"
                onClick={() => {
                  onOpenChange(false);
                  setQuery("");
                  router.push(`/companies/${company.id}`);
                }}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-800">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{company.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {company.sector} · {company.stage} · {company.location}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
