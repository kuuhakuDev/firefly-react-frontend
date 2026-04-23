export interface FireflyAccount {
  id: string;
  attributes: {
    name: string;
    type: string;
    account_role: string;
    currency_code: string;
    currency_symbol: string;
    current_balance: string;
    active: boolean;
  };
}

export interface FireflyResponse<T> {
  data: T[];
  meta: {
    pagination?: {
      total: number;
      current_page: number;
    };
  };
}

export interface FireflyTransaction {
  id: string;
  attributes: {
    group_title: string;
    transactions: {
      transaction_journal_id: string;
      type: 'withdrawal' | 'deposit' | 'transfer';
      date: string;
      amount: string;
      description: string;
      source_name: string;
      destination_name: string;
      category_name: string;
      budget_name: string;
    }[];
  };
}

export interface FireflyCategory {
  id: string;
  attributes: {
    name: string;
  };
}

export interface FireflyTag {
  id: string;
  attributes: {
    tag: string;
  };
}

export const FIREFLY_TYPES = true;
