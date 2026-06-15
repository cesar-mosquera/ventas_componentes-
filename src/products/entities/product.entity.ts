import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  sku: string;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  descripcion: string;

  @Column({ type: 'int', default: 0 })
  stock_actual: number;

  @Column({ type: 'int', default: 0 })
  stock_minimo: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  costo_promedio: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  precio_venta: number;

  @Column({ default: 'activo' })
  estado: string;

  @Column({ nullable: true })
  categoria_id: number;
}
