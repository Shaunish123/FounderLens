import { readFileSync, writeFileSync } from 'fs';

let src = readFileSync('src/app/companies/page.tsx', 'utf8');

const oldIdx = src.indexOf('Enrichment Status');
const lineStart = src.lastIndexOf('\n', oldIdx) + 1;
const endMarker = '[thesis]\r\n  );';
const endIdx = src.indexOf(endMarker, oldIdx);
if (endIdx === -1) { console.log('end marker not found'); process.exit(1); }
const oldSlice = src.slice(lineStart, endIdx + endMarker.length);

const newSlice = `      // \u2500\u2500 Enrichment Status + inline Enrich button \u2500\u2500\r\n      {\r\n        id: "status",\r\n        header: "Status",\r\n        cell: ({ row }) => {\r\n          const company = row.original;\r\n          const s = company.enrichedData?.status;\r\n          const isEnriching = enrichingIds.has(company.id);\r\n          if (isEnriching)\r\n            return (\r\n              <Badge className="text-xs bg-amber-500/10 text-amber-400 border-amber-500/20 whitespace-nowrap">\r\n                <Loader2 className="mr-1 h-3 w-3 animate-spin" />\r\n                Enriching\u2026\r\n              </Badge>\r\n            );\r\n          if (s === "complete")\r\n            return (\r\n              <Badge className="text-xs bg-emerald-500/10 text-emerald-400 border-emerald-500/20 whitespace-nowrap">\r\n                <Sparkles className="mr-1 h-3 w-3" />\r\n                Enriched\r\n              </Badge>\r\n            );\r\n          if (s === "error")\r\n            return (\r\n              <button\r\n                className="text-xs text-red-400 underline-offset-4 hover:underline"\r\n                onClick={(e) => { e.stopPropagation(); handleEnrichCompany(company); }}\r\n              >\r\n                Failed \u2014 retry\r\n              </button>\r\n            );\r\n          return (\r\n            <button\r\n              className="flex items-center gap-1 text-xs text-muted-foreground border border-zinc-700 rounded-md px-2 py-1 hover:bg-zinc-800 hover:text-foreground transition-colors whitespace-nowrap"\r\n              onClick={(e) => { e.stopPropagation(); handleEnrichCompany(company); }}\r\n            >\r\n              <Sparkles className="h-3 w-3" />\r\n              Enrich\r\n            </button>\r\n          );\r\n        },\r\n        enableSorting: false,\r\n      },\r\n    ],\r\n    // eslint-disable-next-line react-hooks/exhaustive-deps\r\n    [thesis, enrichingIds]\r\n  );`;

const result = src.replace(oldSlice, newSlice);
if (result === src) { console.log('REPLACEMENT FAILED - no change'); process.exit(1); }
writeFileSync('src/app/companies/page.tsx', result, 'utf8');
console.log('Done! Status column replaced successfully.');
