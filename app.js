const DEFAULT_IDS = [
  "QA",
  "FM",
  "BT",
  "HX",
  "DP",
  "AK",
  "RC",
  "LM",
  "ZF",
  "KN",
  "PE",
  "CU",
  "SJ",
  "VG",
];

const DEFAULT_MATRIX = [
  [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
  [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0],
  [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const parseStations = (raw) => {
  return raw
    .split(/[\s,]+/)
    .map((entry) => entry.trim().toUpperCase())
    .filter((entry) => entry.length > 0)
    .filter((entry) => /^[A-Z]{2}$/.test(entry));
};

const stationValue = (id) => id.charCodeAt(0) + id.charCodeAt(1);

const countInversions = (values) => {
  const mergeSort = (arr) => {
    if (arr.length <= 1) {
      return { arr, count: 0 };
    }
    const mid = Math.floor(arr.length / 2);
    const left = mergeSort(arr.slice(0, mid));
    const right = mergeSort(arr.slice(mid));
    const merged = [];
    let i = 0;
    let j = 0;
    let count = left.count + right.count;

    while (i < left.arr.length && j < right.arr.length) {
      if (left.arr[i] <= right.arr[j]) {
        merged.push(left.arr[i]);
        i += 1;
      } else {
        merged.push(right.arr[j]);
        count += left.arr.length - i;
        j += 1;
      }
    }

    while (i < left.arr.length) {
      merged.push(left.arr[i]);
      i += 1;
    }
    while (j < right.arr.length) {
      merged.push(right.arr[j]);
      j += 1;
    }

    return { arr: merged, count };
  };

  return mergeSort(values).count;
};

const buildMatrix = (size) =>
  Array.from({ length: size }, () => Array.from({ length: size }, () => 0));

const getTopologicalOrder = (order, matrix) => {
  const size = order.length;
  const indegree = Array.from({ length: size }, () => 0);
  const edges = Array.from({ length: size }, () => []);

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (matrix[row][col] === 1) {
        edges[row].push(col);
        indegree[col] += 1;
      }
    }
  }

  const queue = [];
  for (let i = 0; i < size; i += 1) {
    if (indegree[i] === 0) {
      queue.push(i);
    }
  }
  queue.sort((a, b) => a - b);

  const result = [];
  while (queue.length > 0) {
    const current = queue.shift();
    result.push(order[current]);
    edges[current].forEach((next) => {
      indegree[next] -= 1;
      if (indegree[next] === 0) {
        queue.push(next);
      }
    });
    queue.sort((a, b) => a - b);
  }

  return {
    order: result,
    hasCycle: result.length !== size,
  };
};

const hasDependencies = (matrix) =>
  matrix.some((row) => row.some((value) => value === 1));

if (typeof document !== "undefined") {
  const inputEl = document.getElementById("stationsInput");
  const computeBtn = document.getElementById("computeBtn");
  const resetBtn = document.getElementById("resetBtn");
  const stationCountEl = document.getElementById("stationCount");
  const inversionCountEl = document.getElementById("inversionCount");
  const minValueEl = document.getElementById("minValue");
  const maxValueEl = document.getElementById("maxValue");
  const statusTextEl = document.getElementById("statusText");
  const originalListEl = document.getElementById("originalList");
  const sortedListEl = document.getElementById("sortedList");
  const tableBodyEl = document.getElementById("tableBody");
  const matrixOrderEl = document.getElementById("matrixOrder");
  const matrixGridEl = document.getElementById("matrixGrid");
  const topoOrderEl = document.getElementById("topoOrder");
  const topoStatusEl = document.getElementById("topoStatus");

  let matrixData = DEFAULT_MATRIX.map((row) => row.slice());
  let currentMatrixOrder = [];

  const setDefaultInput = () => {
    inputEl.value = DEFAULT_IDS.join(", ");
  };

  const renderChips = (container, items) => {
    container.innerHTML = "";
    items.forEach((item, index) => {
      const chip = document.createElement("div");
      chip.className = "chip";
      chip.style.animationDelay = `${Math.min(index * 0.04, 0.4)}s`;
      chip.innerHTML = `${item.id} <span>${item.value}</span>`;
      container.appendChild(chip);
    });
  };

  const renderTable = (rows) => {
    tableBodyEl.innerHTML = "";
    rows.forEach((row) => {
      const rowEl = document.createElement("div");
      rowEl.className = "table__row";
      rowEl.setAttribute("role", "row");
      rowEl.innerHTML = `
        <span role="cell">${row.id}</span>
        <span role="cell">${row.value}</span>
        <span role="cell">${row.originalIndex + 1}</span>
        <span role="cell">${row.sortedIndex + 1}</span>
      `;
      tableBodyEl.appendChild(rowEl);
    });
  };

  const renderMatrixOrder = (order) => {
    matrixOrderEl.innerHTML = "";
    order.forEach((id) => {
      const chip = document.createElement("span");
      chip.className = "matrix-chip";
      chip.textContent = id;
      matrixOrderEl.appendChild(chip);
    });
  };

  const renderTopologicalOrder = (order) => {
    topoOrderEl.innerHTML = "";
    order.forEach((id) => {
      const chip = document.createElement("span");
      chip.className = "matrix-chip";
      chip.textContent = id;
      topoOrderEl.appendChild(chip);
    });
  };

  const handleMatrixToggle = (rowIndex, colIndex) => {
    if (!currentMatrixOrder.length) return;
    matrixData[rowIndex][colIndex] = matrixData[rowIndex][colIndex] === 1 ? 0 : 1;
    renderMatrixGrid(currentMatrixOrder, matrixData);

    const topoComputed = getTopologicalOrder(currentMatrixOrder, matrixData);
    renderTopologicalOrder(topoComputed.order);

    if (!hasDependencies(matrixData)) {
      topoStatusEl.textContent = "No dependencies set";
    } else if (topoComputed.hasCycle) {
      topoStatusEl.textContent = "Cycle detected";
    } else {
      topoStatusEl.textContent = "Computed activation sequence";
    }
  };

  const renderMatrixGrid = (order, matrix) => {
    matrixGridEl.innerHTML = "";
    matrixGridEl.style.setProperty("--matrix-size", order.length.toString());

    const addCell = (text, className) => {
      const cell = document.createElement("div");
      cell.className = `matrix-cell ${className}`;
      cell.textContent = text;
      matrixGridEl.appendChild(cell);
      return cell;
    };

    addCell("", "matrix-cell--corner");
    order.forEach((id) => addCell(id, "matrix-cell--header"));

    order.forEach((rowId, rowIndex) => {
      addCell(rowId, "matrix-cell--label");
      order.forEach((colId, colIndex) => {
        const value = matrix[rowIndex]?.[colIndex] ?? 0;
        const cell = addCell(
          value.toString(),
          `matrix-cell--value${value === 1 ? " matrix-cell--active" : ""}`
        );
        cell.addEventListener("click", () => handleMatrixToggle(rowIndex, colIndex));
      });
    });
  };

  const updateStatus = (count) => {
    if (count === 0) {
      statusTextEl.textContent = "Already in order";
    } else if (count < 20) {
      statusTextEl.textContent = "Minor drift detected";
    } else {
      statusTextEl.textContent = "Significant disorder";
    }
  };

  const compute = () => {
    const stations = parseStations(inputEl.value);
    stationCountEl.textContent = `${stations.length} stations`;

    if (stations.length === 0) {
      inversionCountEl.textContent = "\u2014";
      minValueEl.textContent = "\u2014";
      maxValueEl.textContent = "\u2014";
      statusTextEl.textContent = "Awaiting input";
      originalListEl.innerHTML = "";
      sortedListEl.innerHTML = "";
      tableBodyEl.innerHTML = "";
      matrixOrderEl.innerHTML = "";
      matrixGridEl.innerHTML = "";
      topoOrderEl.innerHTML = "";
      topoStatusEl.textContent = "Awaiting matrix";
      return;
    }

    const original = stations.map((id, index) => ({
      id,
      value: stationValue(id),
      originalIndex: index,
    }));

    const values = original.map((item) => item.value);
    const inversions = countInversions(values);

    const sorted = [...original]
      .sort((a, b) => (a.value === b.value ? a.originalIndex - b.originalIndex : a.value - b.value))
      .map((item, index) => ({ ...item, sortedIndex: index }));

    const sortedMap = new Map(sorted.map((item) => [item.id, item.sortedIndex]));
    const tableRows = original.map((item) => ({
      ...item,
      sortedIndex: sortedMap.get(item.id),
    }));

    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    inversionCountEl.textContent = inversions.toLocaleString();
    minValueEl.textContent = minValue;
    maxValueEl.textContent = maxValue;
    updateStatus(inversions);

    renderChips(originalListEl, original);
    renderChips(sortedListEl, sorted);
    renderTable(tableRows);

    const matrixOrder = sorted.map((item) => item.id);
    currentMatrixOrder = matrixOrder;
    if (matrixData.length !== matrixOrder.length) {
      matrixData = matrixOrder.length === DEFAULT_MATRIX.length
        ? DEFAULT_MATRIX.map((row) => row.slice())
        : buildMatrix(matrixOrder.length);
    }
    renderMatrixOrder(matrixOrder);
    renderMatrixGrid(matrixOrder, matrixData);

    const topoComputed = getTopologicalOrder(matrixOrder, matrixData);
    renderTopologicalOrder(topoComputed.order);

    if (!hasDependencies(matrixData)) {
      topoStatusEl.textContent = "No dependencies set";
    } else if (topoComputed.hasCycle) {
      topoStatusEl.textContent = "Cycle detected";
    } else {
      topoStatusEl.textContent = "Computed activation sequence";
    }
  };

  computeBtn.addEventListener("click", compute);
  resetBtn.addEventListener("click", () => {
    setDefaultInput();
    compute();
  });

  inputEl.addEventListener("input", () => {
    stationCountEl.textContent = `${parseStations(inputEl.value).length} stations`;
  });

  setDefaultInput();
  compute();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    DEFAULT_IDS,
    DEFAULT_MATRIX,
    parseStations,
    stationValue,
    countInversions,
    buildMatrix,
    getTopologicalOrder,
    hasDependencies,
  };
}
