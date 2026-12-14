
const simplifyDebts = (members) => {
  const creditors = [];
  const debtors = [];

  members.forEach((member) => {
    if (member.netBalance > 0) {
      creditors.push({
        user: member.user,
        remaining: member.netBalance,
      });
    } else if (member.netBalance < 0) {
      debtors.push({
        user: member.user,
        remaining: Math.abs(member.netBalance),
      });
    }
  });

  creditors.sort((a, b) => b.remaining - a.remaining);
  debtors.sort((a, b) => b.remaining - a.remaining);

  const transactions = [];

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(
      debtor.remaining,
      creditor.remaining
    );

    transactions.push({
      fromUser: debtor.user,
      toUser: creditor.user,
      amount,
    });

    debtor.remaining -= amount;
    creditor.remaining -= amount;

    if (debtor.remaining === 0) i++;
    if (creditor.remaining === 0) j++;
  }

  return transactions;
};

module.exports = simplifyDebts;
