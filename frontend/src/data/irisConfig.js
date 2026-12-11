export const FEATURES = [
  {
    key: 'sepal length (cm)',
    label: 'Sepal Length',
    shortLabel: 'Sepal L',
    min: 4.0,
    max: 8.0,
    step: 0.1,
    datasetRange: '4.3 – 7.9 cm',
    defaultValue: 5.8,
  },
  {
    key: 'sepal width (cm)',
    label: 'Sepal Width',
    shortLabel: 'Sepal W',
    min: 1.8,
    max: 4.6,
    step: 0.1,
    datasetRange: '2.0 – 4.4 cm',
    defaultValue: 3.0,
  },
  {
    key: 'petal length (cm)',
    label: 'Petal Length',
    shortLabel: 'Petal L',
    min: 0.8,
    max: 7.2,
    step: 0.1,
    datasetRange: '1.0 – 6.9 cm',
    defaultValue: 4.3,
  },
  {
    key: 'petal width (cm)',
    label: 'Petal Width',
    shortLabel: 'Petal W',
    min: 0.1,
    max: 2.8,
    step: 0.1,
    datasetRange: '0.1 – 2.5 cm',
    defaultValue: 1.3,
  },
]

export const SPECIES_META = {
  setosa: {
    displayName: 'Iris setosa',
    commonName: 'Bristle-pointed Iris',
    accent: '#5b5bd6',
    softBg: '#f0f0ff',
    border: '#d6d6fb',
    description: 'Compact petals with broad sepals; native to subarctic coastal regions.',
  },
  versicolor: {
    displayName: 'Iris versicolor',
    commonName: 'Blue Flag Iris',
    accent: '#c26d18',
    softBg: '#fff6eb',
    border: '#f7dec0',
    description: 'Balanced petal-to-sepal proportions; common in North American wetlands.',
  },
  virginica: {
    displayName: 'Iris virginica',
    commonName: 'Virginia Iris',
    accent: '#18794e',
    softBg: '#eefaf3',
    border: '#c3e9d5',
    description: 'Elongated, wide petals and tall stems; native to eastern marshlands.',
  },
}

export const PRESETS = [
  {
    id: 'setosa',
    label: 'Setosa avg',
    values: {
      'sepal length (cm)': 5.0,
      'sepal width (cm)': 3.4,
      'petal length (cm)': 1.5,
      'petal width (cm)': 0.2,
    },
  },
  {
    id: 'versicolor',
    label: 'Versicolor avg',
    values: {
      'sepal length (cm)': 5.9,
      'sepal width (cm)': 2.8,
      'petal length (cm)': 4.3,
      'petal width (cm)': 1.3,
    },
  },
  {
    id: 'virginica',
    label: 'Virginica avg',
    values: {
      'sepal length (cm)': 6.6,
      'sepal width (cm)': 3.0,
      'petal length (cm)': 5.6,
      'petal width (cm)': 2.0,
    },
  },
]

export const DEFAULT_VALUES = FEATURES.reduce((acc, f) => {
  acc[f.key] = f.defaultValue
  return acc
}, {})

export const FALLBACK_IMPORTANCES = {
  'sepal length (cm)': 10.6,
  'sepal width (cm)': 2.2,
  'petal length (cm)': 43.6,
  'petal width (cm)': 43.6,
}
