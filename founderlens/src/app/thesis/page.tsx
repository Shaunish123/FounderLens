"use client";

import { useState, useCallback } from "react";
import {
  Brain,
  Plus,
  X,
  RotateCcw,
  Save,
  Target,
  MapPin,
  Flag,
  AlertTriangle,
  Tag,
  Gauge,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useThesis } from "@/lib/context";
import { DEFAULT_THESIS, ThesisConfig } from "@/lib/types";

function TagInput({
  label,
  icon: Icon,
  items,
  onAdd,
  onRemove,
  placeholder,
  tagColor = "bg-zinc-800/80",
}: {
  label: string;
  icon: React.ElementType;
  items: string[];
  onAdd: (item: string) => void;
  onRemove: (index: number) => void;
  placeholder: string;
  tagColor?: string;
}) {
  const [value, setValue] = useState("");

  const handleAdd = () => {
    const trimmed = value.trim();
    if (trimmed && !items.includes(trimmed)) {
      onAdd(trimmed);
      setValue("");
    }
  };

  return (
    <div className="space-y-3">
      <Label className="flex items-center gap-2 text-sm font-medium">
        <Icon className="h-4 w-4 text-muted-foreground" />
        {label}
      </Label>
      <div className="flex gap-2">
        <Input
          placeholder={placeholder}
          className="bg-zinc-950 border-zinc-800"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
        />
        <Button
          size="sm"
          variant="outline"
          className="border-zinc-800 shrink-0"
          onClick={handleAdd}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5 min-h-[32px]">
        {items.map((item, i) => (
          <Badge
            key={i}
            variant="secondary"
            className={`${tagColor} pr-1 cursor-default group`}
          >
            {item}
            <button
              onClick={() => onRemove(i)}
              className="ml-1 rounded-full p-0.5 hover:bg-zinc-700 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
        {items.length === 0 && (
          <p className="text-xs text-muted-foreground italic">
            No items added yet
          </p>
        )}
      </div>
    </div>
  );
}

export default function ThesisPage() {
  const { thesis, setThesis, resetThesis, isHydrated } = useThesis();
  const [saved, setSaved] = useState(false);

  const update = useCallback(
    (field: keyof ThesisConfig, value: ThesisConfig[keyof ThesisConfig]) => {
      setThesis((prev: ThesisConfig) => ({ ...prev, [field]: value }));
    },
    [setThesis]
  );

  const addToArray = useCallback(
    (field: keyof ThesisConfig, item: string) => {
      setThesis((prev: ThesisConfig) => ({
        ...prev,
        [field]: [...(prev[field] as string[]), item],
      }));
    },
    [setThesis]
  );

  const removeFromArray = useCallback(
    (field: keyof ThesisConfig, index: number) => {
      setThesis((prev: ThesisConfig) => ({
        ...prev,
        [field]: (prev[field] as string[]).filter((_, i) => i !== index),
      }));
    },
    [setThesis]
  );

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-pulse text-muted-foreground">
          Loading thesis configuration...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Brain className="h-6 w-6" />
            Investment Thesis
          </h1>
          <p className="text-sm text-muted-foreground">
            Define what the AI should look for when scoring companies
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-zinc-800"
            onClick={() => {
              resetThesis();
            }}
          >
            <RotateCcw className="mr-2 h-3.5 w-3.5" />
            Reset
          </Button>
          <Button size="sm" onClick={handleSave}>
            <Save className="mr-2 h-3.5 w-3.5" />
            {saved ? "Saved!" : "Save"}
          </Button>
        </div>
      </div>

      {/* Thesis Name */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-base">Thesis Name</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            className="bg-zinc-950 border-zinc-800 text-base"
            value={thesis.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g., My Investment Thesis"
          />
        </CardContent>
      </Card>

      {/* Investment Focus */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-4 w-4" />
            Investment Focus
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <TagInput
            label="Target Industries"
            icon={Target}
            items={thesis.industries}
            onAdd={(item) => addToArray("industries", item)}
            onRemove={(idx) => removeFromArray("industries", idx)}
            placeholder="e.g., SaaS, AI/ML, FinTech..."
            tagColor="bg-blue-500/10 text-blue-400 border-blue-500/20"
          />

          <Separator className="bg-zinc-800" />

          <TagInput
            label="Target Stages"
            icon={Gauge}
            items={thesis.stages}
            onAdd={(item) => addToArray("stages", item)}
            onRemove={(idx) => removeFromArray("stages", idx)}
            placeholder="e.g., Pre-Seed, Seed, Series A..."
            tagColor="bg-violet-500/10 text-violet-400 border-violet-500/20"
          />

          <Separator className="bg-zinc-800" />

          <TagInput
            label="Target Geographies"
            icon={MapPin}
            items={thesis.geographies}
            onAdd={(item) => addToArray("geographies", item)}
            onRemove={(idx) => removeFromArray("geographies", idx)}
            placeholder="e.g., India, USA, Europe..."
            tagColor="bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
          />
        </CardContent>
      </Card>

      {/* Signal Flags */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Flag className="h-4 w-4" />
            Signal Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <TagInput
            label="Green Flags (Positive Signals)"
            icon={Flag}
            items={thesis.greenFlags}
            onAdd={(item) => addToArray("greenFlags", item)}
            onRemove={(idx) => removeFromArray("greenFlags", idx)}
            placeholder="e.g., hiring, open source, B2B..."
            tagColor="bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
          />

          <Separator className="bg-zinc-800" />

          <TagInput
            label="Red Flags (Negative Signals)"
            icon={AlertTriangle}
            items={thesis.redFlags}
            onAdd={(item) => addToArray("redFlags", item)}
            onRemove={(idx) => removeFromArray("redFlags", idx)}
            placeholder="e.g., no website, consumer only..."
            tagColor="bg-red-500/10 text-red-400 border-red-500/20"
          />
        </CardContent>
      </Card>

      {/* Keywords */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Keywords
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TagInput
            label="Target Keywords"
            icon={Tag}
            items={thesis.keywords}
            onAdd={(item) => addToArray("keywords", item)}
            onRemove={(idx) => removeFromArray("keywords", idx)}
            placeholder="e.g., API, platform, enterprise..."
            tagColor="bg-amber-500/10 text-amber-400 border-amber-500/20"
          />
        </CardContent>
      </Card>

      {/* Minimum Score */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Gauge className="h-4 w-4" />
            Minimum Score Threshold
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Input
              type="number"
              min={0}
              max={100}
              className="w-24 bg-zinc-950 border-zinc-800"
              value={thesis.minScore}
              onChange={(e) =>
                update("minScore", Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))
              }
            />
            <p className="text-sm text-muted-foreground">
              Companies scoring below this threshold will be flagged in the
              discovery table.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Current Thesis Preview */}
      <Card className="border-zinc-800 bg-zinc-900/50">
        <CardHeader>
          <CardTitle className="text-base">Thesis Preview (JSON)</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs font-mono bg-zinc-950 rounded-md p-4 border border-zinc-800 overflow-auto max-h-64">
            {JSON.stringify(thesis, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
