import React from "react";

interface Props {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export const PaginationControls: React.FC<Props> = ({
  page,
  pageSize,
  total,
  onPageChange
}) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const goPrev = () => {
    if (page > 1) onPageChange(page - 1);
  };

  const goNext = () => {
    if (page < totalPages) onPageChange(page + 1);
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8 }}>
      <button onClick={goPrev} disabled={page <= 1}>
        Prev
      </button>
      <span>
        Page {page} / {totalPages}
      </span>
      <button onClick={goNext} disabled={page >= totalPages}>
        Next
      </button>
      <span>({total} items)</span>
    </div>
  );
};
