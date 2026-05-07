import { getAllByUserId as getAllService, create as createService, update as updateService, deleteAddress as deleteService,
  setDefault as setDefaultService
} from '../services/addressService.js';
import { asyncHandler } from '../utilities/asyncHandler.js';
import { badRequest, httpError } from '../utilities/httpError.js';

const getAll = asyncHandler(async function getAll(request, response) {
  const userId = request.userId;
  const addresses = await getAllService(userId);
  response.status(200).json(addresses);
});

const create = asyncHandler(async function create(request, response) {
  const userId = request.userId;
  const { country, city, addressLine, postalCode, isDefault } = request.body;

  if (!country || !city || !addressLine || !postalCode) {
    throw badRequest('All fields are required');
  }

  const address = await createService(userId, {
    country,
    city,
    addressLine,
    postalCode,
    isDefault,
  });

  response.status(201).json(address);
});

const update = asyncHandler(async function update(request, response) {
  const userId = request.userId;
  const id = parseInt(request.params.id);
  const { country, city, addressLine, postalCode, isDefault } = request.body;

  const address = await updateService(id, userId, {
    country,
    city,
    addressLine,
    postalCode,
    isDefault,
  });

  response.status(200).json(address);
});

const deleteAddress = asyncHandler(async function deleteAddress(request, response) {
  const userId = request.userId;
  const id = parseInt(request.params.id);
  
  await deleteService(id, userId);
  response.status(204).end();
});

const setDefault = asyncHandler(async function setDefault(request, response) {
  const userId = request.userId;
  const id = parseInt(request.params.id);
  
  const address = await setDefaultService(id, userId);
  response.status(200).json(address);
});

export { getAll, create, update, deleteAddress, setDefault };