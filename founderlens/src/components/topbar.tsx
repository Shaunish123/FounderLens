"use client";

import { Search, Command } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { SearchDialog } from "@/components/search-dialog";

export function Topbar() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <header className="flex h-14 shrink-0 items-center border-b border-zinc-800 px-4 gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 !h-4" />

        <div className="flex flex-1 items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">
            SignalScout
          </h2>

          <Button
            variant="outline"
            size="sm"
            className="relative h-8 w-64 justify-start rounded-md border-zinc-800 bg-zinc-900/50 text-sm text-muted-foreground hover:bg-zinc-800/50"
            onClick={() => setSearchOpen(true)}
          >
            <Search className="mr-2 h-3.5 w-3.5" />
            <span>Search companies...</span>
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-0.5 rounded border border-zinc-700 bg-zinc-800 px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </Button>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
