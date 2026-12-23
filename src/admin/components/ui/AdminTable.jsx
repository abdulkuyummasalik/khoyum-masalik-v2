"use client";
import { Edit2, Trash2 } from "lucide-react";
import CardGlare from "@/admin/components/CardGlare";

export function AdminTable({ columns, data, onEdit, onDelete, keyExtractor = (item, idx) => item.id || idx }) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-40 flex items-center justify-center border border-dashed border-foreground/20 rounded-2xl bg-foreground/[0.01]">
        <p className="text-foreground/50 text-sm">Tidak ada data.</p>
      </div>
    );
  }

  return (
    <CardGlare roundedClass="rounded-2xl" className="w-full">
      <div className="w-full overflow-x-auto border border-foreground/10 bg-foreground/[0.02]">
        <table className="w-full text-sm text-left">
        <thead className="text-xs text-foreground/60 uppercase bg-foreground/[0.05] border-b border-foreground/10">
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className="px-6 py-4 font-medium tracking-wider">
                {col.header}
              </th>
            ))}
            <th className="px-6 py-4 font-medium tracking-wider text-right">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-foreground/5">
          {data.map((row, rowIdx) => (
            <tr key={keyExtractor(row, rowIdx)} className="hover:bg-foreground/[0.02] transition-colors">
              {columns.map((col, idx) => (
                <td key={idx} className="px-6 py-4 align-middle">
                  {col.accessor ? (typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]) : col.cell ? col.cell(row) : null}
                </td>
              ))}
              <td className="px-6 py-4 align-middle text-right space-x-2 whitespace-nowrap">
                <button
                  onClick={() => onEdit(row)}
                  className="p-2 inline-flex items-center justify-center rounded-lg bg-sky-400/10 text-sky-400 hover:bg-sky-400/20 transition-colors"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(row)}
                  className="p-2 inline-flex items-center justify-center rounded-lg bg-red-400/10 text-red-400 hover:bg-red-400/20 transition-colors"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </CardGlare>
  );
}
