import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ParamEditor, type Model, type Param } from "./ParamEditor";

function makeFixture() {
  const params: Param[] = [
    { id: 1, name: "Назначение", type: "string" },
    { id: 2, name: "Длина", type: "string" }
  ];

  const model: Model = {
    paramValues: [
      { paramId: 1, value: "повседневное" },
      { paramId: 2, value: "макси" }
    ],
    colors: []
  };

  return { params, model };
}

describe("ParamEditor", () => {
  it("отображает поля по params", () => {
    const { params, model } = makeFixture();
    const ref = React.createRef<ParamEditor>();

    render(<ParamEditor ref={ref} params={params} model={model} />);

    expect(screen.getByLabelText("Назначение")).toBeInTheDocument();
    expect(screen.getByLabelText("Длина")).toBeInTheDocument();
  });

  it("корректно инициализируется из model.paramValues", () => {
    const { params, model } = makeFixture();
    const ref = React.createRef<ParamEditor>();

    render(<ParamEditor ref={ref} params={params} model={model} />);

    expect(
      (screen.getByLabelText("Назначение") as HTMLInputElement).value
    ).toBe("повседневное");
    expect((screen.getByLabelText("Длина") as HTMLInputElement).value).toBe(
      "макси"
    );
  });

  it("возвращает корректный getModel() после изменений", async () => {
    const user = userEvent.setup();
    const { params, model } = makeFixture();
    const ref = React.createRef<ParamEditor>();

    render(<ParamEditor ref={ref} params={params} model={model} />);

    const lengthInput = screen.getByLabelText("Длина") as HTMLInputElement;

    await user.clear(lengthInput);
    await user.type(lengthInput, "мини");

    const result = ref.current!.getModel();

    expect(result).toEqual({
      ...model,
      paramValues: [
        { paramId: 1, value: "повседневное" },
        { paramId: 2, value: "мини" }
      ]
    });
  });
});
