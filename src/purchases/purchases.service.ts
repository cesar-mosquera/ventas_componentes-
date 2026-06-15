import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Purchase } from './entities/purchase.entity';
import { PurchaseDetail } from './entities/purchase-detail.entity';
import { Product } from '../../products/entities/product.entity';

@Injectable()
export class PurchasesService {
  constructor(
    @InjectRepository(Purchase)
    private readonly purchaseRepository: Repository<Purchase>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createPurchaseDto: any): Promise<Purchase> {
    const { proveedor_id, numero_factura_proveedor, detalles } = createPurchaseDto;
    
    const purchase = new Purchase();
    purchase.proveedor_id = proveedor_id;
    purchase.numero_factura_proveedor = numero_factura_proveedor;
    purchase.estado = 'PENDIENTE';
    purchase.detalles = [];

    let total = 0;
    for (const det of detalles) {
      const detail = new PurchaseDetail();
      detail.producto_id = det.producto_id;
      detail.cantidad = det.cantidad;
      detail.costo_unitario = det.costo_unitario;
      detail.subtotal = det.cantidad * det.costo_unitario;
      purchase.detalles.push(detail);
      total += detail.subtotal;
    }
    purchase.total = total;

    return await this.purchaseRepository.save(purchase);
  }

  async completePurchase(id: number): Promise<Purchase> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const purchase = await queryRunner.manager.findOne(Purchase, {
        where: { id },
        relations: ['detalles'],
      });

      if (!purchase) {
        throw new NotFoundException(`Purchase #${id} not found`);
      }

      if (purchase.estado === 'COMPLETADA') {
        throw new BadRequestException(`Purchase #${id} is already completed`);
      }

      // Proceso CMP y actualización de stock
      for (const detail of purchase.detalles) {
        const product = await queryRunner.manager.findOne(Product, {
          where: { id: detail.producto_id },
        });

        if (!product) {
          throw new NotFoundException(`Product #${detail.producto_id} not found`);
        }

        const stockActual = Number(product.stock_actual);
        const costoPromedioActual = Number(product.costo_promedio);
        const cantidadComprada = Number(detail.cantidad);
        const costoCompra = Number(detail.costo_unitario);

        // CMP = ((Stock Actual * Coste Actual) + (Cantidad Comprada * Coste de Compra)) / (Stock Actual + Cantidad Comprada)
        const newStock = stockActual + cantidadComprada;
        const newCMP = ((stockActual * costoPromedioActual) + (cantidadComprada * costoCompra)) / newStock;

        product.stock_actual = newStock;
        product.costo_promedio = newCMP;

        await queryRunner.manager.save(Product, product);
      }

      purchase.estado = 'COMPLETADA';
      const updatedPurchase = await queryRunner.manager.save(Purchase, purchase);

      await queryRunner.commitTransaction();
      return updatedPurchase;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
