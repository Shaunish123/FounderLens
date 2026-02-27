"use client";

import { useState } from "react";
import Link from "next/link";
import {
  List,
  Plus,
  Trash2,
  Building2,
  Calendar,
  FolderOpen,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLists, useCompanies } from "@/lib/context";

export default function ListsPage() {
  const { lists, createList, deleteList } = useLists();
  const { companies } = useCompanies();
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCreate = () => {
    if (!newName.trim()) return;
    createList(newName.trim(), newDesc.trim() || undefined);
    setNewName("");
    setNewDesc("");
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <List className="h-6 w-6" />
            Watchlists
          </h1>
          <p className="text-sm text-muted-foreground">
            Organize companies into custom watchlists
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-2 h-3.5 w-3.5" />
              New List
            </Button>
          </DialogTrigger>
          <DialogContent className="border-zinc-800 bg-zinc-950">
            <DialogHeader>
              <DialogTitle>Create Watchlist</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  placeholder="e.g., AI Infrastructure Picks"
                  className="bg-zinc-900 border-zinc-800"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                />
              </div>
              <div className="space-y-2">
                <Label>Description (optional)</Label>
                <Textarea
                  placeholder="What is this list about?"
                  className="bg-zinc-900 border-zinc-800 resize-none"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>
              <Button className="w-full" onClick={handleCreate}>
                Create List
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {lists.length === 0 ? (
        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">No watchlists yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first list to organize companies
            </p>
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-3.5 w-3.5" />
              Create your first list
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {lists.map((list) => {
            const listCompanies = companies.filter((c) =>
              list.companyIds.includes(c.id)
            );
            return (
              <Card
                key={list.id}
                className="border-zinc-800 bg-zinc-900/50 transition-colors hover:bg-zinc-800/50"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{list.name}</CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-red-400"
                      onClick={() => deleteList(list.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  {list.description && (
                    <p className="text-xs text-muted-foreground">
                      {list.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      {list.companyIds.length} companies
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(list.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  {listCompanies.length > 0 && (
                    <div className="space-y-1">
                      {listCompanies.slice(0, 3).map((c) => (
                        <Link
                          key={c.id}
                          href={`/companies/${c.id}`}
                          className="flex items-center gap-2 rounded-md p-1.5 text-sm hover:bg-zinc-800/60 transition-colors"
                        >
                          <div className="h-6 w-6 rounded bg-zinc-800 flex items-center justify-center">
                            <Building2 className="h-3 w-3 text-muted-foreground" />
                          </div>
                          <span className="truncate">{c.name}</span>
                          <Badge
                            variant="secondary"
                            className="ml-auto text-[10px] bg-zinc-800"
                          >
                            {c.sector}
                          </Badge>
                        </Link>
                      ))}
                      {listCompanies.length > 3 && (
                        <p className="text-xs text-muted-foreground pl-2">
                          +{listCompanies.length - 3} more
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
