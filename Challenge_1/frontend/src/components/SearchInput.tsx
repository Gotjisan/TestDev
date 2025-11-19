import React from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput: React.FC<Props> = ({ value, onChange }) => {
  return (
    <input
      type="text"
      placeholder="Search name or email..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ padding: 4, minWidth: 260 }}
    />
  );
};
