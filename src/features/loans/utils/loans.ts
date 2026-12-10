export const buildBank = (data: any) => {
  const { fee, interest, behaviour, ...rest } = data;

  return {
    ...rest,
    type: "BANK",
    behaviour,
    ...(behaviour === "FLAT_FEE" && { fee }),
    ...((behaviour === "ADD_ON" || behaviour === "REDUCING_BALANCE") && {
      interest,
    }),
  };
};

export const buildPersonal = (data: any) => {
  const {
    splitBy,
    paymentAmount,
    paymentTerm,
    method,
    frequency,
    every,
    firstPayment,
    dueDate,
    ...rest
  } = data;

  return {
    ...rest,
    type: "PERSONAL",
    method,
    ...(method === "ONCE" && { dueDate }),
    ...(method === "SPLIT" && {
      ...(splitBy === "TERM" && {
        paymentTerm,
        frequency,
        every,
        firstPayment,
      }),
    }),
  };
};
