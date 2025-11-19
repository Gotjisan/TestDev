import React from "react";
import { OrgTree } from "./components/OrgTree";
import "./App.css";

const App: React.FC = () => {
  return (
    <div className="app-root">
      <div className="app-shell">
        <OrgTree />
      </div>
    </div>
  );
};

export default App;
