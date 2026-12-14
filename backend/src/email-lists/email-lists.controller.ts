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
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { EmailListsService } from './email-lists.service';
import { CreateEmailListDto } from './dto/create-email-list.dto';
import { UpdateEmailListDto } from './dto/update-email-list.dto';
import { AddRecipientDto } from './dto/add-recipient.dto';
import { UpdateRecipientTypeDto } from './dto/update-recipient-type.dto';
import { RequireApp } from '../common/decorators/require-app.decorator';
import { PrincipalUser } from '../common/decorators/principal.decorator';
import { Principal } from '../common/interfaces/principal';

@ApiTags('Email Lists')
@ApiBearerAuth()
@RequireApp('EMAIL_PORTAL')
@Controller('email-lists')
export class EmailListsController {
  constructor(private readonly emailListsService: EmailListsService) {}

  @Get()
  @ApiOperation({ summary: 'List email lists with optional application filter' })
  @ApiQuery({ name: 'applicationId', required: false, type: String })
  findAll(@Query('applicationId') applicationId?: string) {
    return this.emailListsService.findAll(applicationId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get email list by ID with recipients' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.emailListsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create an email list' })
  create(
    @Body() dto: CreateEmailListDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.emailListsService.create(dto, principal.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an email list' })
  @ApiParam({ name: 'id', type: String })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateEmailListDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.emailListsService.update(id, dto, principal.id);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle email list status' })
  @ApiParam({ name: 'id', type: String })
  toggleStatus(
    @Param('id') id: string,
    @PrincipalUser() principal: Principal,
  ) {
    return this.emailListsService.toggleStatus(id, principal.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an email list' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string, @PrincipalUser() principal: Principal) {
    return this.emailListsService.remove(id, principal.id);
  }

  @Post(':id/recipients')
  @ApiOperation({ summary: 'Add a recipient to an email list' })
  @ApiParam({ name: 'id', type: String })
  addRecipient(
    @Param('id') id: string,
    @Body() dto: AddRecipientDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.emailListsService.addRecipient(id, dto, principal.id);
  }

  @Delete(':id/recipients/:recipientId')
  @ApiOperation({ summary: 'Remove a recipient from an email list' })
  @ApiParam({ name: 'id', type: String })
  @ApiParam({ name: 'recipientId', type: String })
  removeRecipient(
    @Param('id') id: string,
    @Param('recipientId') recipientId: string,
    @PrincipalUser() principal: Principal,
  ) {
    return this.emailListsService.removeRecipient(
      id,
      recipientId,
      principal.id,
    );
  }

  @Patch(':id/recipients/:recipientId')
  @ApiOperation({ summary: 'Update recipient type (TO/CC/BCC), role, and priority' })
  @ApiParam({ name: 'id', type: String })
  @ApiParam({ name: 'recipientId', type: String })
  updateRecipientType(
    @Param('id') id: string,
    @Param('recipientId') recipientId: string,
    @Body() dto: UpdateRecipientTypeDto,
    @PrincipalUser() principal: Principal,
  ) {
    return this.emailListsService.updateRecipientType(
      id,
      recipientId,
      dto,
      principal.id,
    );
  }
}
