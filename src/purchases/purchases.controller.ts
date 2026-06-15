import { Controller, Post, Body, Patch, Param } from '@nestjs/common';
import { PurchasesService } from './purchases.service';

@Controller('purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Post()
  create(@Body() createPurchaseDto: any) {
    return this.purchasesService.create(createPurchaseDto);
  }

  @Patch(':id/complete')
  completePurchase(@Param('id') id: string) {
    return this.purchasesService.completePurchase(+id);
  }
}
