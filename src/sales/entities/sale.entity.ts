import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { SaleDetail } from './sale-detail.entity';

@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  numero_comprobante: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  fecha_venta: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  iva: number; // 15%

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total: number;

  @Column({ default: 'PROCESADA' })
  estado: string; // PROCESADA, CANCELADA

  @OneToMany(() => SaleDetail, (detail) => detail.venta, { cascade: true })
  detalles: SaleDetail[];
}
