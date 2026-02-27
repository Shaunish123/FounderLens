"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  ThesisConfig,
  DEFAULT_THESIS,
  Company,
  WatchList,
} from "@/lib/types";

// ── Thesis Context ──

interface ThesisContextType {
  thesis: ThesisConfig;
  setThesis: (thesis: ThesisConfig | ((prev: ThesisConfig) => ThesisConfig)) => void;
  resetThesis: () => void;
  isHydrated: boolean;
}

const ThesisContext = createContext<ThesisContextType | undefined>(undefined);

export function ThesisProvider({ children }: { children: ReactNode }) {
  const [thesis, setThesis, , isHydrated] =
    useLocalStorage<ThesisConfig>("signalscout-thesis", DEFAULT_THESIS);

  const resetThesis = () => setThesis(DEFAULT_THESIS);

  return (
    <ThesisContext.Provider value={{ thesis, setThesis, resetThesis, isHydrated }}>
      {children}
    </ThesisContext.Provider>
  );
}

export function useThesis() {
  const context = useContext(ThesisContext);
  if (!context) throw new Error("useThesis must be used within ThesisProvider");
  return context;
}

// ── Companies Context ──

interface CompaniesContextType {
  companies: Company[];
  setCompanies: (companies: Company[] | ((prev: Company[]) => Company[])) => void;
  updateCompany: (id: string, updates: Partial<Company>) => void;
  saveCompany: (company: Company) => void;
  removeCompany: (id: string) => void;
  getCompany: (id: string) => Company | undefined;
  isHydrated: boolean;
}

const CompaniesContext = createContext<CompaniesContextType | undefined>(
  undefined
);

export function CompaniesProvider({ children }: { children: ReactNode }) {
  const [companies, setCompanies, , isHydrated] =
    useLocalStorage<Company[]>("signalscout-companies", []);

  const updateCompany = (id: string, updates: Partial<Company>) => {
    setCompanies((prev: Company[]) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const saveCompany = (company: Company) => {
    setCompanies((prev: Company[]) => {
      const exists = prev.find((c) => c.id === company.id);
      if (exists) {
        return prev.map((c) => (c.id === company.id ? company : c));
      }
      return [...prev, { ...company, savedAt: new Date().toISOString() }];
    });
  };

  const removeCompany = (id: string) => {
    setCompanies((prev: Company[]) => prev.filter((c) => c.id !== id));
  };

  const getCompany = (id: string) => companies.find((c) => c.id === id);

  return (
    <CompaniesContext.Provider
      value={{
        companies,
        setCompanies,
        updateCompany,
        saveCompany,
        removeCompany,
        getCompany,
        isHydrated,
      }}
    >
      {children}
    </CompaniesContext.Provider>
  );
}

export function useCompanies() {
  const context = useContext(CompaniesContext);
  if (!context)
    throw new Error("useCompanies must be used within CompaniesProvider");
  return context;
}

// ── Lists Context ──

interface ListsContextType {
  lists: WatchList[];
  setLists: (lists: WatchList[] | ((prev: WatchList[]) => WatchList[])) => void;
  createList: (name: string, description?: string) => WatchList;
  updateList: (id: string, updates: Partial<WatchList>) => void;
  deleteList: (id: string) => void;
  addToList: (listId: string, companyId: string) => void;
  removeFromList: (listId: string, companyId: string) => void;
  isHydrated: boolean;
}

const ListsContext = createContext<ListsContextType | undefined>(undefined);

export function ListsProvider({ children }: { children: ReactNode }) {
  const [lists, setLists, , isHydrated] = useLocalStorage<WatchList[]>(
    "signalscout-lists",
    []
  );

  const createList = (name: string, description?: string) => {
    const newList: WatchList = {
      id: crypto.randomUUID(),
      name,
      description,
      companyIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setLists((prev: WatchList[]) => [...prev, newList]);
    return newList;
  };

  const updateList = (id: string, updates: Partial<WatchList>) => {
    setLists((prev: WatchList[]) =>
      prev.map((l) =>
        l.id === id
          ? { ...l, ...updates, updatedAt: new Date().toISOString() }
          : l
      )
    );
  };

  const deleteList = (id: string) => {
    setLists((prev: WatchList[]) => prev.filter((l) => l.id !== id));
  };

  const addToList = (listId: string, companyId: string) => {
    setLists((prev: WatchList[]) =>
      prev.map((l) =>
        l.id === listId && !l.companyIds.includes(companyId)
          ? {
              ...l,
              companyIds: [...l.companyIds, companyId],
              updatedAt: new Date().toISOString(),
            }
          : l
      )
    );
  };

  const removeFromList = (listId: string, companyId: string) => {
    setLists((prev: WatchList[]) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              companyIds: l.companyIds.filter((id) => id !== companyId),
              updatedAt: new Date().toISOString(),
            }
          : l
      )
    );
  };

  return (
    <ListsContext.Provider
      value={{
        lists,
        setLists,
        createList,
        updateList,
        deleteList,
        addToList,
        removeFromList,
        isHydrated,
      }}
    >
      {children}
    </ListsContext.Provider>
  );
}

export function useLists() {
  const context = useContext(ListsContext);
  if (!context) throw new Error("useLists must be used within ListsProvider");
  return context;
}
