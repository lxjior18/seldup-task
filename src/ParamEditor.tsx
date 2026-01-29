import React from "react";

export type ParamType = "string";

export interface Param {
  id: number;
  name: string;
  type?: ParamType;
}

export interface ParamValue {
  paramId: number;
  value: string;
}

export type Color = unknown;

export interface Model {
  paramValues: ParamValue[];
  colors: Color[];
}

export interface Props {
  params: Param[];
  model: Model;
}

type ValuesById = Record<number, string>;

interface State {
  valuesById: ValuesById;
}

type FieldProps = {
  param: Required<Pick<Param, "id" | "name">> & { type: ParamType };
  value: string;
  onChange: (next: string) => void;
};

const fieldRegistry: Record<ParamType, React.FC<FieldProps>> = {
  string: function StringField({ param, value, onChange }: FieldProps) {
    const inputId = `param-${param.id}`;

    return (
      <div className="pe-field">
        <label className="pe-label" htmlFor={inputId}>
          {param.name}
        </label>
        <input
          className="pe-input"
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  }
};

function normalizeParam(
  p: Param
): Required<Pick<Param, "id" | "name">> & { type: ParamType } {
  return { id: p.id, name: p.name, type: p.type ?? "string" };
}

function buildValuesById(params: Param[], model: Model): ValuesById {
  const map: ValuesById = {};
  const existing = new Map<number, string>();

  for (const pv of model?.paramValues ?? [])
    existing.set(pv.paramId, pv.value ?? "");

  for (const p of params) map[p.id] = existing.get(p.id) ?? "";

  return map;
}

function buildModel(
  params: Param[],
  valuesById: ValuesById,
  baseModel: Model
): Model {
  return {
    ...baseModel,
    colors: baseModel?.colors ?? [],
    paramValues: params.map((p) => ({
      paramId: p.id,
      value: valuesById[p.id] ?? ""
    }))
  };
}

export class ParamEditor extends React.PureComponent<Props, State> {
  public constructor(props: Props) {
    super(props);
    this.state = { valuesById: buildValuesById(props.params, props.model) };
  }

  public componentDidUpdate(prevProps: Props) {
    if (
      prevProps.params !== this.props.params ||
      prevProps.model !== this.props.model
    ) {
      this.setState({
        valuesById: buildValuesById(this.props.params, this.props.model)
      });
    }
  }

  private setParamValue = (paramId: number, nextValue: string) => {
    this.setState((prev) => ({
      valuesById: { ...prev.valuesById, [paramId]: nextValue }
    }));
  };

  public getModel(): Model {
    return buildModel(
      this.props.params,
      this.state.valuesById,
      this.props.model
    );
  }

  public render() {
    const { params } = this.props;
    const { valuesById } = this.state;

    return (
      <div className="pe-root">
        {params.map((raw) => {
          const param = normalizeParam(raw);
          const Field = fieldRegistry[param.type];

          if (!Field) {
            return (
              <div key={param.id} className="pe-unsupported">
                Тип параметра <b>{String(param.type)}</b> не поддерживается.
              </div>
            );
          }

          return (
            <Field
              key={param.id}
              param={param}
              value={valuesById[param.id] ?? ""}
              onChange={(next) => this.setParamValue(param.id, next)}
            />
          );
        })}
      </div>
    );
  }
}
