"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const key = "nizam-erp-document-series-v1";
const defaults = [
  {
    document: "Quotations",
    prefix: "QT",
    nextNumber: "1125",
    approval: "No approval",
  },
  {
    document: "Client purchase orders",
    prefix: "PO",
    nextNumber: "1225",
    approval: "No approval",
  },
  {
    document: "Delivery notes",
    prefix: "DN",
    nextNumber: "1325",
    approval: "Operations review",
  },
  {
    document: "Invoices",
    prefix: "INV",
    nextNumber: "1425",
    approval: "Finance review",
  },
  {
    document: "Receipts",
    prefix: "RCT",
    nextNumber: "1525",
    approval: "No approval",
  },
  {
    document: "Credit notes",
    prefix: "CN",
    nextNumber: "1625",
    approval: "Finance review",
  },
  {
    document: "Vendor bills",
    prefix: "VB",
    nextNumber: "1725",
    approval: "Finance review",
  },
  {
    document: "Vendor payments",
    prefix: "VP",
    nextNumber: "1825",
    approval: "Finance review",
  },
];
type Series = typeof defaults;

export function DocumentNumbering({
  onToast,
}: {
  onToast: (message: string) => void;
}) {
  const [series, setSeries] = useState<Series>(defaults);
  const [saved, setSaved] = useState<Series>(defaults);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored) as Series;
        setSeries(parsed);
        setSaved(parsed);
      }
    } catch {
      /* Keep the demo defaults when storage is unavailable. */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(key, JSON.stringify(saved));
  }, [saved, ready]);
  const update = (
    index: number,
    property: "prefix" | "nextNumber" | "approval",
    value: string,
  ) =>
    setSeries((current) =>
      current.map((row, currentIndex) =>
        currentIndex === index ? { ...row, [property]: value } : row,
      ),
    );
  return (
    <Card className="erp-panel">
      <CardContent className="document-series-panel">
        <div className="permission-heading">
          <div>
            <strong>Document numbering & approvals</strong>
            <span>
              Maintain Saudi fiscal-year number series for generated documents.
            </span>
          </div>
          <Button
            size="sm"
            disabled={JSON.stringify(series) === JSON.stringify(saved)}
            onClick={() => {
              setSaved(series);
              localStorage.setItem(key, JSON.stringify(series));
              onToast("Document series and approval defaults saved.");
            }}
          >
            Save settings
          </Button>
        </div>
        <div className="document-series-list">
          {series.map((item, index) => (
            <div className="document-series-row" key={item.document}>
              <strong>{item.document}</strong>
              <label>
                <span>Prefix</span>
                <input
                  aria-label={`${item.document} prefix`}
                  value={item.prefix}
                  maxLength={8}
                  onChange={(event) =>
                    update(index, "prefix", event.target.value.toUpperCase())
                  }
                />
              </label>
              <label>
                <span>Next number</span>
                <input
                  aria-label={`${item.document} next number`}
                  inputMode="numeric"
                  value={item.nextNumber}
                  onChange={(event) =>
                    update(
                      index,
                      "nextNumber",
                      event.target.value.replace(/\D/g, ""),
                    )
                  }
                />
              </label>
              <label>
                <span>Approval</span>
                <select
                  aria-label={`${item.document} approval`}
                  value={item.approval}
                  onChange={(event) =>
                    update(index, "approval", event.target.value)
                  }
                >
                  <option>No approval</option>
                  <option>Operations review</option>
                  <option>Finance review</option>
                  <option>Owner approval</option>
                </select>
              </label>
            </div>
          ))}
        </div>
        <p className="permission-footnote">
          Series are stored locally in this browser and apply to the selected
          demo company.
        </p>
      </CardContent>
    </Card>
  );
}
