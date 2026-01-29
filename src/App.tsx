import { useRef } from "react";
import { ParamEditor, type Model, type Param } from "./ParamEditor";

const params: Param[] = [
  { id: 1, name: "Назначение", type: "string" },
  { id: 2, name: "Длина", type: "string" }
];

const initialModel: Model = {
  paramValues: [
    { paramId: 1, value: "повседневное" },
    { paramId: 2, value: "макси" }
  ],
  colors: []
};

export default function App() {
  const ref = useRef<ParamEditor | null>(null);

  return (
    <div className="app-container">
      <h1 className="app-title">Редактор параметров</h1>
      <div className="app-card">
        <ParamEditor ref={ref} params={params} model={initialModel} />

        <button
          type="button"
          className="btn"
          onClick={() => {
            const model = ref.current?.getModel();
            console.log("getModel()", model);
            alert(JSON.stringify(model, null, 2));
          }}
        >
          Получить Model (getModel)
        </button>
      </div>
    </div>
  );
}
