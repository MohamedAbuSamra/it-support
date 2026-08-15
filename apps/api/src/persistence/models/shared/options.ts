import type { InitOptions, Model, Sequelize } from 'sequelize'

export function tableOptions<M extends Model>(
  sequelize: Sequelize,
  tableName: string,
  extra: Omit<InitOptions<M>, 'sequelize' | 'modelName'> = {},
): InitOptions<M> {
  return {
    sequelize,
    tableName,
    underscored: true,
    freezeTableName: true,
    timestamps: true,
    paranoid: true,
    ...extra,
  }
}
