import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { RecipientsService } from './recipients.service';
import { CreateRecipientDto } from './dto/create-recipient.dto';
import { UpdateRecipientDto } from './dto/update-recipient.dto';
import { QueryRecipientDto } from './dto/query-recipient.dto';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PrincipalUser } from '../common/decorators/principal.decorator';
import { Principal } from '../common/interfaces/principal';

@ApiTags('Recipients')
@ApiBearerAuth()
@RequireApp('EMAIL_PORTAL')
@Controller('recipients')
export class RecipientsController {
  constructor(private readonly recipientsService: RecipientsService) {}

  @Get()
  @ApiOperation({ summary: 'List recipients with search and filters' })
  findAll(@Query() query: QueryRecipientDto) {
    return this.recipientsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get recipient by ID' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.recipientsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a recipient' })
  create(
    @Body() dto: CreateRecipientDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.recipientsService.create(dto, principal.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a recipient' })
  @ApiParam({ name: 'id', type: String })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateRecipientDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.recipientsService.update(id, dto, principal.id);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle recipient status' })
  @ApiParam({ name: 'id', type: String })
  toggleStatus(
    @Param('id') id: string,
    @PrincipalUser() principal: Principal,
  ) {
    return this.recipientsService.toggleStatus(id, principal.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a recipient' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string, @PrincipalUser() principal: Principal) {
    return this.recipientsService.remove(id, principal.id);
  }
}
