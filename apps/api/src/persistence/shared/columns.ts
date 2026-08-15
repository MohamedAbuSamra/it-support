import { DataTypes, type ModelAttributeColumnOptions } from 'sequelize'

function cloneColumn(column: ModelAttributeColumnOptions): ModelAttributeColumnOptions {
  return { ...column }
}

export function serialId(): ModelAttributeColumnOptions {
  return cloneColumn({
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true,
  })
}

export function tokenHashPk(): ModelAttributeColumnOptions {
  return cloneColumn({
    type: DataTypes.STRING,
    allowNull: false,
    primaryKey: true,
  })
}

export function requiredString(length = 255): ModelAttributeColumnOptions {
  return { type: DataTypes.STRING(length), allowNull: false }
}

export function optionalString(length = 255): ModelAttributeColumnOptions {
  return { type: DataTypes.STRING(length), allowNull: true }
}

export function requiredText(): ModelAttributeColumnOptions {
  return { type: DataTypes.TEXT, allowNull: false }
}

export function requiredInt(): ModelAttributeColumnOptions {
  return { type: DataTypes.INTEGER, allowNull: false }
}

export function requiredIntDefault(defaultValue: number): ModelAttributeColumnOptions {
  return { type: DataTypes.INTEGER, allowNull: false, defaultValue }
}

export function foreignKey(table: string): ModelAttributeColumnOptions {
  return {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: table, key: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  }
}

export function createdAtColumn(): ModelAttributeColumnOptions {
  return cloneColumn({
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  })
}

export function updatedAtColumn(): ModelAttributeColumnOptions {
  return cloneColumn({
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  })
}

export function deletedAtColumn(): ModelAttributeColumnOptions {
  return cloneColumn({
    type: DataTypes.DATE,
    allowNull: true,
  })
}

export function optionalDate(): ModelAttributeColumnOptions {
  return cloneColumn({
    type: DataTypes.DATE,
    allowNull: true,
  })
}

export function timestampFields(): {
  createdAt: ModelAttributeColumnOptions
  updatedAt: ModelAttributeColumnOptions
  deletedAt: ModelAttributeColumnOptions
} {
  return {
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
    deletedAt: deletedAtColumn(),
  }
}

export function optionalForeignKey(table: string): ModelAttributeColumnOptions {
  return {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: table, key: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  }
}

export function difficultyColumn(): ModelAttributeColumnOptions {
  return {
    type: DataTypes.STRING(32),
    allowNull: false,
  }
}

export function requiredBoolean(defaultValue = false): ModelAttributeColumnOptions {
  return {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue,
  }
}

export function slugColumn(): ModelAttributeColumnOptions {
  return {
    type: DataTypes.STRING(80),
    allowNull: false,
  }
}

export function requiredJsonObject(): ModelAttributeColumnOptions {
  return {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {},
  }
}
