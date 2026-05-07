import prisma from '../lib/prisma.js'
import { badRequest, notFound } from '../utilities/httpError.js'

async function getAllByUserId(userId) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  })
}

async function create(userId, addressData) {
  const { country, city, addressLine, postalCode, isDefault } = addressData

  if (!country || !city || !addressLine) {
    throw badRequest('Country, City and Address Line are required')
  }

  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false },
    })
  }

  return prisma.address.create({
    data: {
      country,
      city,
      addressLine,
      postalCode,
      isDefault,
      userId,
    }
  })
}

async function update(id, userId, addressData) {
  const address = await prisma.address.findFirst({
    where: { id, userId },
  })

  if (!address) {
    throw notFound('Address not found')
  }

  const { isDefault } = addressData

  if (isDefault) {
    await prisma.address.updateMany({
      where: { 
        userId, 
        NOT: { id } 
      },
      data: { isDefault: false },
    })
  }

  return prisma.address.update({
    where: { id },
    data: {
      country: addressData.country,
      city: addressData.city,
      addressLine: addressData.addressLine,
      postalCode: addressData.postalCode,
      isDefault: addressData.isDefault,
    },
  })
}

async function deleteAddress(id, userId) {
  const address = await prisma.address.findFirst({
    where: { id, userId },
  })

  if (!address) {
    throw notFound('Address not found')
  }

  return prisma.address.delete({
    where: { id },
  })
}

async function setDefault(id, userId) {
  const address = await prisma.address.findFirst({
    where: { id, userId },
  })

  if (!address) {
    throw notFound('Address not found')
  }

  await prisma.address.updateMany({
    where: { userId },
    data: { isDefault: false },
  })

  return prisma.address.update({
    where: { id },
    data: { isDefault: true },
  })
}

export { getAllByUserId, create, update, deleteAddress, setDefault }