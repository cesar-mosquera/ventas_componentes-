import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Provider } from '../../providers/entities/provider.entity';
import { PurchaseDetail } from './purchase-detail.entity';

@Entity('purchases')
export class Purchase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  numero_factura_proveedor: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  fecha_compra: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total: number;

  @Column({ default: 'PENDIENTE' })
  estado: string; // PENDIENTE, COMPLETADA

  @ManyToOne(() => Provider)
  @JoinColumn({ name: 'proveedor_id' })
  proveedor: Provider;

  @Column()
  proveedor_id: number;

  @OneToMany(() => PurchaseDetail, (detail) => detail.compra, { cascade: true })
  detalles: PurchaseDetail[];
}
