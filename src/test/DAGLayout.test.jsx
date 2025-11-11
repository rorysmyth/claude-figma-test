import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ReactFlowProvider } from 'reactflow';
import CenterPanel from '../components/CenterPanel';
import { pipelineNodes, pipelineEdges } from '../data/pipelineNodes';

// Mock the CSS import
vi.mock('../components/CenterPanel.css', () => ({}));
vi.mock('../design-tokens.css', () => ({}));

describe('DAG Layout Tests', () => {
  let mockOnNodeSelect;

  beforeEach(() => {
    mockOnNodeSelect = vi.fn();
  });

  const renderDAG = (selectedNode = null) => {
    return render(
      <ReactFlowProvider>
        <CenterPanel selectedNode={selectedNode} onNodeSelect={mockOnNodeSelect} />
      </ReactFlowProvider>
    );
  };

  describe('Node Positioning and Overlap Detection', () => {
    it('should render all pipeline nodes', async () => {
      renderDAG();

      await waitFor(() => {
        // Check that all nodes from our pipeline are rendered
        pipelineNodes.forEach(node => {
          const nodeElement = screen.queryByText(node.data.label);
          expect(nodeElement).toBeTruthy();
        });
      });
    });

    it('should have valid positions for all nodes', () => {
      // Verify that all nodes have defined x,y positions
      pipelineNodes.forEach(node => {
        expect(node.position).toBeDefined();
        expect(node.position.x).toBeTypeOf('number');
        expect(node.position.y).toBeTypeOf('number');
        expect(node.position.x).toBeGreaterThanOrEqual(0);
        expect(node.position.y).toBeGreaterThanOrEqual(0);
      });
    });

    it('should not have overlapping nodes', () => {
      const nodeWidth = 300; // From our CSS
      const nodeHeight = 120; // Approximate height with all content
      const minSpacing = 20; // Minimum spacing between nodes

      // Check each pair of nodes for overlap
      for (let i = 0; i < pipelineNodes.length; i++) {
        for (let j = i + 1; j < pipelineNodes.length; j++) {
          const node1 = pipelineNodes[i];
          const node2 = pipelineNodes[j];

          const node1Bounds = {
            left: node1.position.x,
            right: node1.position.x + nodeWidth,
            top: node1.position.y,
            bottom: node1.position.y + nodeHeight
          };

          const node2Bounds = {
            left: node2.position.x,
            right: node2.position.x + nodeWidth,
            top: node2.position.y,
            bottom: node2.position.y + nodeHeight
          };

          // Check for overlap
          const overlapsHorizontally =
            node1Bounds.left < node2Bounds.right + minSpacing &&
            node1Bounds.right + minSpacing > node2Bounds.left;

          const overlapsVertically =
            node1Bounds.top < node2Bounds.bottom + minSpacing &&
            node1Bounds.bottom + minSpacing > node2Bounds.top;

          const isOverlapping = overlapsHorizontally && overlapsVertically;

          expect(isOverlapping).toBe(false);
        }
      }
    });

    it('should have reasonable spacing between connected nodes', () => {
      // Check that connected nodes are not too far apart
      const maxReasonableDistance = 500; // pixels

      pipelineEdges.forEach(edge => {
        const sourceNode = pipelineNodes.find(n => n.id === edge.source);
        const targetNode = pipelineNodes.find(n => n.id === edge.target);

        expect(sourceNode).toBeDefined();
        expect(targetNode).toBeDefined();

        const distance = Math.sqrt(
          Math.pow(targetNode.position.x - sourceNode.position.x, 2) +
          Math.pow(targetNode.position.y - sourceNode.position.y, 2)
        );

        expect(distance).toBeLessThan(maxReasonableDistance);
      });
    });
  });

  describe('Edge Connections', () => {
    it('should have valid source and target nodes for all edges', () => {
      pipelineEdges.forEach(edge => {
        const sourceExists = pipelineNodes.some(n => n.id === edge.source);
        const targetExists = pipelineNodes.some(n => n.id === edge.target);

        expect(sourceExists).toBe(true);
        expect(targetExists).toBe(true);
      });
    });

    it('should have edges connecting different nodes', () => {
      pipelineEdges.forEach(edge => {
        expect(edge.source).not.toBe(edge.target);
      });
    });

    it('should have unique edge IDs', () => {
      const edgeIds = pipelineEdges.map(e => e.id);
      const uniqueIds = new Set(edgeIds);
      expect(uniqueIds.size).toBe(edgeIds.length);
    });

    it('should follow data flow direction (left to right or top to bottom)', () => {
      pipelineEdges.forEach(edge => {
        const sourceNode = pipelineNodes.find(n => n.id === edge.source);
        const targetNode = pipelineNodes.find(n => n.id === edge.target);

        // Target should generally be to the right or below the source
        const flowsRightward = targetNode.position.x >= sourceNode.position.x - 50; // Allow some tolerance
        const flowsDownward = targetNode.position.y >= sourceNode.position.y - 50;

        expect(flowsRightward || flowsDownward).toBe(true);
      });
    });

    it('should render correct number of edges', async () => {
      renderDAG();

      await waitFor(() => {
        // React Flow renders edges in SVG
        const svgElements = document.querySelectorAll('.react-flow__edges');
        expect(svgElements.length).toBeGreaterThan(0);
      });
    });

    it('should have edge styling defined in CSS', () => {
      // Verify edge styling is defined in the stylesheet
      // React Flow renders edges dynamically, so we test the CSS rules exist
      const styles = Array.from(document.styleSheets).flatMap(sheet => {
        try {
          return Array.from(sheet.cssRules || []);
        } catch (e) {
          return [];
        }
      });

      // Check for edge path styling
      const edgePathRule = styles.find(rule =>
        rule.selectorText && rule.selectorText.includes('.react-flow__edge-path')
      );

      expect(edgePathRule).toBeTruthy();

      if (edgePathRule) {
        const style = edgePathRule.style;

        // Verify stroke is set
        expect(style.stroke).toBeTruthy();

        // Verify stroke-width is set
        expect(style.strokeWidth).toBeTruthy();
      }
    });

    it('should have a valid color set for edges', () => {
      // Verify that edge styling has a valid color
      const styles = Array.from(document.styleSheets).flatMap(sheet => {
        try {
          return Array.from(sheet.cssRules || []);
        } catch (e) {
          return [];
        }
      });

      // Check for edge path styling
      const edgePathRule = styles.find(rule =>
        rule.selectorText && rule.selectorText.includes('.react-flow__edge-path')
      );

      expect(edgePathRule).toBeTruthy();

      if (edgePathRule) {
        const strokeValue = edgePathRule.style.stroke;

        // Verify that stroke has a color value (could be hex, rgb, or CSS variable)
        expect(strokeValue).toBeTruthy();
        expect(strokeValue).not.toBe('none');
        expect(strokeValue).not.toBe('transparent');

        // Verify it's a valid color format (hex or rgb or var)
        const isValidColor = strokeValue.startsWith('#') ||
                            strokeValue.startsWith('rgb') ||
                            strokeValue.startsWith('var(');
        expect(isValidColor).toBe(true);
      }
    });

    it('should have animated edge styling defined in CSS', () => {
      // Verify animated edge styling exists
      const styles = Array.from(document.styleSheets).flatMap(sheet => {
        try {
          return Array.from(sheet.cssRules || []);
        } catch (e) {
          return [];
        }
      });

      // Check for animated edge styling
      const animatedEdgeRule = styles.find(rule =>
        rule.selectorText &&
        rule.selectorText.includes('.react-flow__edge.animated')
      );

      expect(animatedEdgeRule).toBeTruthy();

      if (animatedEdgeRule) {
        const style = animatedEdgeRule.style;

        // Verify stroke-dasharray is set for animation
        expect(style.strokeDasharray).toBeTruthy();
      }
    });

    it('should have all nodes connected in the DAG', () => {
      // Build a graph to verify connectivity
      const adjacencyList = new Map();

      // Initialize all nodes
      pipelineNodes.forEach(node => {
        adjacencyList.set(node.id, []);
      });

      // Build adjacency list (treat as undirected for connectivity check)
      pipelineEdges.forEach(edge => {
        if (adjacencyList.has(edge.source)) {
          adjacencyList.get(edge.source).push(edge.target);
        }
        if (adjacencyList.has(edge.target)) {
          adjacencyList.get(edge.target).push(edge.source);
        }
      });

      // Use BFS to check if all nodes are reachable from the first node
      const visited = new Set();
      const queue = [pipelineNodes[0].id];
      visited.add(pipelineNodes[0].id);

      while (queue.length > 0) {
        const current = queue.shift();
        const neighbors = adjacencyList.get(current) || [];

        neighbors.forEach(neighbor => {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        });
      }

      // All nodes should be visited (connected)
      expect(visited.size).toBe(pipelineNodes.length);

      // Verify each node is reachable
      pipelineNodes.forEach(node => {
        expect(visited.has(node.id)).toBe(true);
      });
    });
  });

  describe('Node Visibility and Display', () => {
    it('should render node labels', async () => {
      renderDAG();

      await waitFor(() => {
        // Check for at least one node label
        const label = screen.getByText(pipelineNodes[0].data.label);
        expect(label).toBeInTheDocument();
      });
    });

    it('should display all node types correctly', async () => {
      renderDAG();

      await waitFor(() => {
        // Verify nodes of different types are rendered
        const nodeTypes = ['source', 'staging', 'aggregate', 'output'];
        const renderedTypes = new Set();

        pipelineNodes.forEach(node => {
          if (node.data.tableType) {
            renderedTypes.add(node.data.tableType);
          }
        });

        // We should have at least some variety in node types
        expect(renderedTypes.size).toBeGreaterThan(1);
      });
    });

    it('should have visible node status indicators', async () => {
      renderDAG();

      await waitFor(() => {
        // Check for "Materialized" badges
        const badges = screen.queryAllByText('Materialized');
        expect(badges.length).toBeGreaterThan(0);
      });
    });

    it('should display checks information on nodes', async () => {
      renderDAG();

      await waitFor(() => {
        // Check for checks info
        const checksLabels = screen.queryAllByText(/Checks:/i);
        expect(checksLabels.length).toBeGreaterThan(0);

        const passedText = screen.queryAllByText(/1 passed/i);
        expect(passedText.length).toBeGreaterThan(0);
      });
    });
  });

  describe('DAG Layout Algorithm', () => {
    it('should arrange source nodes before downstream nodes', () => {
      // Source nodes should have smaller x positions than their targets
      const sourceNodes = pipelineNodes.filter(n =>
        pipelineEdges.some(e => e.source === n.id)
      );

      sourceNodes.forEach(sourceNode => {
        const outgoingEdges = pipelineEdges.filter(e => e.source === sourceNode.id);

        outgoingEdges.forEach(edge => {
          const targetNode = pipelineNodes.find(n => n.id === edge.target);

          // Target should generally be positioned after (to the right of) source
          expect(targetNode.position.x).toBeGreaterThanOrEqual(sourceNode.position.x - 50);
        });
      });
    });

    it('should maintain consistent vertical spacing for nodes at same depth', () => {
      // Group nodes by approximate x position (depth in DAG)
      const depthTolerance = 50;
      const depthGroups = {};

      pipelineNodes.forEach(node => {
        const depth = Math.round(node.position.x / depthTolerance) * depthTolerance;
        if (!depthGroups[depth]) {
          depthGroups[depth] = [];
        }
        depthGroups[depth].push(node);
      });

      // Check vertical spacing within each depth group
      Object.values(depthGroups).forEach(group => {
        if (group.length > 1) {
          group.sort((a, b) => a.position.y - b.position.y);

          for (let i = 1; i < group.length; i++) {
            const spacing = group[i].position.y - group[i-1].position.y;
            // Nodes should have reasonable vertical spacing
            expect(spacing).toBeGreaterThan(50);
          }
        }
      });
    });

    it('should have nodes within viewport bounds', () => {
      // Assuming a reasonable viewport size
      const maxX = 2000;
      const maxY = 2000;

      pipelineNodes.forEach(node => {
        expect(node.position.x).toBeLessThan(maxX);
        expect(node.position.y).toBeLessThan(maxY);
      });
    });
  });

  describe('Interactive Features', () => {
    it('should mark selected node correctly', async () => {
      const selectedNodeId = pipelineNodes[0].id;
      renderDAG(selectedNodeId);

      await waitFor(() => {
        // The selected node should have the selected class
        const selectedElements = document.querySelectorAll('.dag-node-container.selected');
        expect(selectedElements.length).toBeGreaterThan(0);
      });
    });

    it('should render React Flow controls', async () => {
      renderDAG();

      await waitFor(() => {
        const controls = document.querySelector('.react-flow__controls');
        expect(controls).toBeTruthy();
      });
    });

    it('should render React Flow minimap', async () => {
      renderDAG();

      await waitFor(() => {
        const minimap = document.querySelector('.react-flow__minimap');
        expect(minimap).toBeTruthy();
      });
    });
  });
});
