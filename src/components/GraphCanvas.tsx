import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { Entity, EntityType, Relationship } from "../data/schema";

export function GraphCanvas({
  entities,
  relationships,
  enabledTypes,
}: {
  entities: Entity[];
  relationships: Relationship[];
  enabledTypes: EntityType[];
}) {
  const navigate = useNavigate();
  const nodes = useMemo(() => entities.filter((entity) => enabledTypes.includes(entity.type)), [entities, enabledTypes]);
  const nodePositions = useMemo(() => {
    const centerX = 410;
    const centerY = 280;
    const radius = Math.max(135, Math.min(235, nodes.length * 24));
    return new Map(
      nodes.map((entity, index) => {
        const angle = (index / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2;
        return [
          entity.id,
          {
            x: centerX + Math.cos(angle) * radius,
            y: centerY + Math.sin(angle) * radius,
          },
        ];
      }),
    );
  }, [nodes]);

  const visibleRelationships = relationships.filter(
    (relationship) => nodePositions.has(relationship.fromEntityId) && nodePositions.has(relationship.toEntityId),
  );

  return (
    <svg className="graph-canvas" viewBox="0 0 820 560" role="img" aria-label="Entity relationship graph">
      {visibleRelationships.map((relationship) => {
        const from = nodePositions.get(relationship.fromEntityId);
        const to = nodePositions.get(relationship.toEntityId);
        if (!from || !to) return null;
        return (
          <g key={relationship.id}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#ba9870" strokeWidth="2" strokeDasharray="4 6" />
            <text x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 6} textAnchor="middle" fill="#5d4a38" fontSize="11">
              {relationship.type.replace(/_/g, " ")}
            </text>
          </g>
        );
      })}
      {nodes.map((entity) => {
        const position = nodePositions.get(entity.id);
        if (!position) return null;
        return (
          <g
            key={entity.id}
            role="link"
            tabIndex={0}
            onClick={() => navigate(`/entities/${entity.id}`)}
            onKeyDown={(event) => {
              if (event.key === "Enter") navigate(`/entities/${entity.id}`);
            }}
            style={{ cursor: "pointer" }}
          >
            <circle cx={position.x} cy={position.y} r="38" fill="#fff9ee" stroke="#a94f3f" strokeWidth="2" />
            <text x={position.x} y={position.y - 2} textAnchor="middle" fill="#24170f" fontSize="13" fontWeight="700">
              {trimLabel(entity.name)}
            </text>
            <text x={position.x} y={position.y + 15} textAnchor="middle" fill="#806b54" fontSize="10">
              {entity.type}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function trimLabel(label: string): string {
  return label.length > 16 ? `${label.slice(0, 14)}...` : label;
}

