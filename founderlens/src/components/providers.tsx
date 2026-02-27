"use client";

import { ReactNode } from "react";
import { ThesisProvider, CompaniesProvider, ListsProvider } from "@/lib/context";
import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThesisProvider>
      <CompaniesProvider>
        <ListsProvider>
          <SidebarProvider>
            <TooltipProvider delayDuration={0}>
              {children}
            </TooltipProvider>
          </SidebarProvider>
        </ListsProvider>
      </CompaniesProvider>
    </ThesisProvider>
  );
}
